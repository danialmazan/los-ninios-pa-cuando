# Period analyses: F01 (long-run trend and peers), F02 (births split),
# F03 (ages at birth), F04 (timing adjustment). Methodology §3, §4, §6.

# F01 ---------------------------------------------------------------------

# Children per woman and births, 1922-2025. INE's official figure from 1975
# (the headline, ADR 0001); HFD before 1975, flagged as lower quality.
# Births: HFD before 1975, every registered birth from 1975.
long_run_series <- function(hfd_period, ine_tfr, births_totals) {
  ine <- ine_tfr[nationality == "Ambas nacionalidades" & order == "Todos", .(year, tfr = value)]
  pre <- hfd_period[year < min(ine$year), .(year, tfr = tfr_hfd, births = births_hfd, source = "HFD")]
  post <- merge(ine, births_totals[, .(year, births)], by = "year", all = TRUE)[, source := "INE"]
  out <- rbind(pre, post, use.names = TRUE)
  out[, quality := data.table::fifelse(year < 1975L, "lower", "standard")][order(year)]
}

# Peers: Eurostat for the EU countries and the EU average, HFD for Japan and
# South Korea (not in Eurostat). Spain itself comes from INE on the site.
PEERS <- c(IT = "Italy", PT = "Portugal", EL = "Greece", FR = "France", DE = "Germany",
           SE = "Sweden", JP = "Japan", KR = "South Korea", EU27_2020 = "EU-27")
peer_tfr <- function(eurostat_file, hfd_zip) {
  e <- data.table::fread(eurostat_file)[indic_de == "TOTFERRT" & geo %in% names(PEERS),
                                        .(code = geo, year = as.integer(TIME_PERIOD), tfr = as.numeric(OBS_VALUE),
                                          flag = OBS_FLAG, source = "Eurostat")]
  h <- read_hfd(hfd_zip, "tfrRR.txt")[Code %in% c("JPN", "KOR"),
                                       .(code = data.table::fifelse(Code == "JPN", "JP", "KR"), year = Year,
                                         tfr = TFR, flag = "", source = "HFD")]
  out <- rbind(e, h)[!is.na(tfr)]
  out[, country := PEERS[code]][order(code, year)]
}

# COVID note (§10.4): monthly births from HFD's Short-Term Fertility
# Fluctuations series against what 2017-2019 would predict (calendar-month
# effects and a log-linear trend), January 2020 on.
covid_births <- function(stff_file, base = 2017:2019) {
  d <- data.table::fread(stff_file, colClasses = "character")[CountryCode == "ESP"]
  m <- data.table::melt(d, id.vars = "Year", measure.vars = month.name, variable.name = "month_name",
                        value.name = "births")
  m[, `:=`(Year = as.integer(Year), month = match(month_name, month.name),
           births = suppressWarnings(as.numeric(births)))]
  m <- m[!is.na(births), .(year = Year, month, births)][order(year, month)]
  m[, t := (year - 2000) * 12 + month]
  fit <- stats::lm(log(births) ~ factor(month) + t, data = m[year %in% base])
  m[, expected := exp(stats::predict(fit, newdata = m))]
  m[year >= min(base), .(year, month, births, expected, diff_pct = 100 * (births / expected - 1))]
}

# F02 ---------------------------------------------------------------------

# Births = women 15-49 x age mix x age-specific rates. The change between two
# years is split into the three factors with a Shapley (Das Gupta) average
# over the order of change. Births here are those to resident mothers.
births_inputs <- function(asfr) {
  a <- asfr[, .(births = sum(births), pop = pop[1]), by = .(year, age)]
  a[, `:=`(women = sum(pop), rate = births / pop), by = year]
  a[, mix := pop / women][]
}
births_split <- function(inputs, pairs) {
  data.table::rbindlist(lapply(pairs, function(p) {
    a <- inputs[year == p[1]][order(age)]; b <- inputs[year == p[2]][order(age)]
    f <- list(women = list(a$women[1], b$women[1]), mix = list(a$mix, b$mix), rate = list(a$rate, b$rate))
    val <- function(z) f$women[[z[1]]] * sum(f$mix[[z[2]]] * f$rate[[z[3]]])
    combos <- as.matrix(expand.grid(1:2, 1:2, 1:2))
    v <- apply(combos, 1, val); names(v) <- apply(combos, 1, paste, collapse = "")
    phi <- sapply(1:3, function(i) {
      others <- combos[combos[, i] == 1, , drop = FALSE]
      sum(apply(others, 1, function(z) {
        s <- sum(z == 2); z2 <- z; z2[i] <- 2
        factorial(s) * factorial(3 - s - 1) / factorial(3) * (v[paste(z2, collapse = "")] - v[paste(z, collapse = "")])
      }))
    })
    data.table::data.table(from = p[1], to = p[2], births_from = v["111"], births_to = v["222"],
                           change = v["222"] - v["111"], women = phi[1], age_mix = phi[2], rates = phi[3])
  }))
}

# Share of women 15-49 who are 40 or over, by year.
share_40plus <- function(inputs) inputs[, .(over40 = sum(mix[age >= 40L])), by = year][order(year)]

# Boys born for every 100 girls. From 2007 the record gives the newborn's sex
# in byte 167 (1 boy, 6 girl).
boys_per_100_girls <- function(zip) {
  con <- unz(zip, mnp_data_member(zip)); on.exit(close(con))
  sex <- table(substring(readLines(con, encoding = "bytes", warn = FALSE), 167, 167))
  stopifnot(setequal(names(sex), c("1", "6")))
  100 * sex[["1"]] / sex[["6"]]
}

# F03 ---------------------------------------------------------------------

# Mother's age at birth in months, by year and birth order (all records).
age_months_by_order <- function(mnp) {
  d <- mnp[!is.na(mb_year) & !is.na(mb_month) & mb_month %in% 1:12 & !is.na(month)]
  d[, age_m := 12L * (year - mb_year) + (month - mb_month)]
  d <- d[age_m >= 10L * 12L & age_m < 60L * 12L]
  d[, ord := data.table::fifelse(is.na(order), NA_integer_, pmin(order, 4L))]
  rbind(d[, .N, by = .(year, order = ord, age_m)], d[, .(order = 0L, N = .N), by = .(year, age_m)])
}
age_percentiles <- function(am, probs = c(0.1, 0.25, 0.5, 0.75, 0.9)) {
  am <- am[!is.na(order)][order(year, order, age_m)]
  am[, cum := cumsum(N) / sum(N), by = .(year, order)]
  out <- am[, .(p = probs, age = sapply(probs, function(q) age_m[which(cum >= q)[1]] / 12)), by = .(year, order)]
  data.table::dcast(out, year + order ~ paste0("p", 100 * p), value.var = "age")
}

# Shares of births to mothers under 20 and aged 40+, among records with a
# known age (only one birth in 1979 and one in 2013 lack it).
age_tail_shares <- function(births_age_order) {
  births_age_order[!is.na(age), .(births = sum(births), under20 = sum(births[age <= 19L]) / sum(births),
                       over40 = sum(births[age >= 40L]) / sum(births)), by = year][order(year)]
}

# Age-specific rates by year (all orders), for the animated curve.
asfr_all <- function(asfr) asfr[, .(asfr = sum(asfr)), by = .(year, age)][order(year, age)]

# Change in the (rate-based) mean age at birth between two years, split by age
# band: each band contributes through its share of the rates and through the
# mean age within it (Kitagawa). Shares are measured against the average of
# the two years' overall means, so a band's share term is positive when it
# grows and sits above the mean.
AGE_BANDS <- c(-Inf, 19, 24, 29, 34, 39, Inf)
AGE_BAND_LABELS <- c("<20", "20-24", "25-29", "30-34", "35-39", "40+")
mab_by_band <- function(asfr, pairs) {
  a <- asfr_all(asfr)[, band := cut(age, AGE_BANDS, AGE_BAND_LABELS)]
  b <- a[, .(s = sum(asfr), m = sum((age + 0.5) * asfr) / sum(asfr)), by = .(year, band)]
  b[, s := s / sum(s), by = year]
  data.table::rbindlist(lapply(pairs, function(p) {
    x <- merge(b[year == p[1]], b[year == p[2]], by = "band", suffixes = c("_a", "_b"))
    ma <- sum(x$s_a * x$m_a); mb <- sum(x$s_b * x$m_b); mbar <- (ma + mb) / 2
    x[, .(from = p[1], to = p[2], band, share_from = s_a, share_to = s_b,
          share_term = (s_b - s_a) * ((m_a + m_b) / 2 - mbar),
          within_term = (s_a + s_b) / 2 * (m_b - m_a), mab_from = ma, mab_to = mb)]
  }))
}

# F04 ---------------------------------------------------------------------

# Timing adjustment, extended to the last year with a backward difference
# (flagged), plus HFD's published figure and a pooled-orders sensitivity.
bongaarts_feeney_edge <- function(period) {
  x <- data.table::copy(period[order > 0L])[order(order, year)]
  x[, r := mab - data.table::shift(mab, 1L), by = order]
  x[year == max(year), .(tfr = sum(tfr), adj_tfr = sum(tfr / (1 - r)), method = "backward"), by = year]
}
bongaarts_feeney_pooled <- function(period) {
  x <- period[order == 0L][order(year)]
  x[, r := (data.table::shift(mab, -1L) - data.table::shift(mab, 1L)) / 2]
  x[, .(year, tfr, adj_tfr = tfr / (1 - r), method = "pooled")]
}
timing_series <- function(tempo, period, hfd_zip) {
  h <- read_hfd(hfd_zip, "adjtfrRR.txt")[Code == "ESP", .(year = Year, adj_tfr = adjTFR, method = "hfd")]
  t <- rbind(tempo[, .(year, tfr, adj_tfr, method)], bongaarts_feeney_edge(period),
             bongaarts_feeney_pooled(period), h, fill = TRUE)
  t <- t[!is.na(adj_tfr)]
  band <- t[method %in% c("yearly", "smoothed", "backward"),
            .(adj_low = min(adj_tfr), adj_high = max(adj_tfr), n_methods = .N), by = year]
  tfr <- period[order == 0L, .(year, tfr)]
  band <- merge(tfr, band, by = "year")
  band[, `:=`(later_low = tfr - adj_high, later_high = tfr - adj_low,
              edge = year >= max(year) - 1L)]
  list(methods = t[order(method, year)], band = band[order(year)])
}
