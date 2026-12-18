# Web exports (docs/PLAN.md section 2): one JSON file per figure under
# exports/web/v1/figures/, plus a manifest with checksums and size budgets.
# Output is deterministic: no timestamps and fixed rounding. Numbers keep more
# decimals than the site shows, so that rounding them again gives the right figure.

WEB_DIR <- "exports/web/v1"
FIGURE_BUDGET_GZ <- 150 * 1024
TOTAL_BUDGET_GZ <- 1.5 * 1024^2

# Whole women out of 100: largest remainders, so every birth year adds up to 100.
to_100 <- function(p) {
  x <- 100 * p / sum(p); f <- floor(x)
  i <- order(-(x - f))[seq_len(100 - sum(f))]
  f[i] <- f[i] + 1
  as.integer(f)
}

# Sources of a figure, from the lock: one entry per source group, with the
# citation, licence, number of files and latest download date.
provenance <- function(patterns, lock_file, sources_file) {
  lock <- data.table::rbindlist(jsonlite::fromJSON(lock_file, simplifyVector = FALSE)$files)
  yml <- yaml::read_yaml(sources_file)
  hit <- lock[Reduce(`|`, lapply(patterns, grepl, x = key))]
  found <- vapply(patterns, function(p) any(grepl(p, lock$key)), logical(1))
  if (!all(found)) stop("Not in the sources lock: ", paste(patterns[!found], collapse = ", "))
  unname(lapply(unique(hit$group), function(g) {
    x <- hit[group == g]
    list(group = g, citation = yml[[g]]$citation, licence = yml[[g]]$licence, files = nrow(x),
         retrieved = max(x$retrieved), urls = if (nrow(x) <= 4) as.list(x$url) else list(x$url[1], x$url[nrow(x)]))
  }))
}

rows <- function(m) unname(lapply(seq_len(nrow(m)), function(i) unname(unlist(m[i]))))

# F05: family sizes by birth year ------------------------------------------
figure_f05 <- function(family_sizes, sources) {
  sizes <- c("none", "one", "two", "three_plus")
  lev <- family_sizes[role == "level"][order(birth_year)]
  rng <- family_sizes[role == "range" & version == "survey"][order(birth_year)]
  stopifnot(!anyNA(lev[, ..sizes]), identical(lev$birth_year, min(lev$birth_year):max(lev$birth_year)))
  change <- which(lev$source[-1] != lev$source[-nrow(lev)]) + 1L
  list(
    id = "f05", tier = NA, units = list(women = "women out of 100", share = "percent of women", ccf = "children per woman"),
    sizes = sizes,
    year = lev$birth_year,
    women = unname(lapply(rows(lev[, ..sizes]), to_100)),
    share = lapply(rows(lev[, ..sizes]), function(r) round(100 * r, 1)),
    ccf = round(lev$ccf, 3),
    kind = lev$status,
    source = lev$source,
    # Other edge of the range for modelled years: the unadjusted survey.
    unadjusted = list(year = rng$birth_year, share = lapply(rows(rng[, ..sizes]), function(r) round(100 * r, 1))),
    source_changes = lev$birth_year[change],
    provenance = list(sources = sources, caveats = c("census_change_1946", "survey_calibrated_to_register"))
  )
}

# F03: age-specific rates and percentiles by birth order --------------------
# Groups: all births, first, second, third or later. An age with no births of
# that order is an observed zero; a missing population would stay missing.
figure_f03 <- function(asfr, births_age_months, tails, sources) {
  groups <- list(all = 1:4, first = 1L, second = 2L, third_plus = 3:4)
  years <- sort(unique(asfr$year)); ages <- 15:49
  grid <- data.table::CJ(year = years, age = ages)
  stopifnot(nrow(unique(asfr[, .(year, age)])) == nrow(grid))
  rate <- lapply(groups, function(g) {
    x <- merge(grid, asfr[order %in% g, .(asfr = sum(asfr)), by = .(year, age)], by = c("year", "age"), all.x = TRUE)
    x[is.na(asfr), asfr := 0]
    unname(lapply(years, function(y) round(1000 * x[year == y][order(age), asfr], 1)))
  })
  am <- births_age_months
  pct <- lapply(groups, function(g) {
    x <- if (length(g) == 4L) am[order == 0L] else am[order %in% g]
    p <- age_percentiles(x[, .(N = sum(N)), by = .(year, age_m)][, order := 1L])
    stopifnot(identical(p$year, years))
    lapply(p[, .(p10, p25, p50, p75, p90)], round, 1)
  })
  stopifnot(identical(tails$year, years))
  list(
    id = "f03", tier = NA, kind = "observed",
    units = list(rate = "births per 1,000 women", percentiles = "years of age", under20 = "percent of births", over40 = "percent of births"),
    year = years, age = ages, rate = rate, percentiles = pct,
    under20 = round(100 * tails$under20, 1), over40 = round(100 * tails$over40, 1),
    provenance = list(sources = sources, caveats = c("rates_residents_only", "first_births_over_reported"))
  )
}

# F01: children per woman and births since 1922, and peers in the latest year
# that every one of them has. Spain is INE's official figure (ADR 0001).
figure_f01 <- function(long_run, peers, covid, sources) {
  stopifnot(identical(long_run$year, min(long_run$year):max(long_run$year)), !anyNA(long_run$tfr))
  one <- peers[code != "EU27_2020"]
  last <- min(one[, max(year), by = code]$V1)
  p <- rbind(one[year == last, .(code, tfr, source)],
             long_run[year == last, .(code = "ES", tfr, source)])[order(-tfr)]
  # Births in December 2020 and January 2021 against what 2017-2019 would predict.
  dip <- covid[(year == 2020L & month == 12L) | (year == 2021L & month == 1L)]
  stopifnot(nrow(dip) == 2L)
  list(
    id = "f01", tier = NA, kind = "observed", units = list(tfr = "children per woman", births = "births"),
    year = long_run$year, tfr = round(long_run$tfr, 2), births = round(long_run$births),
    lower_quality_until = max(long_run[quality == "lower", year]),
    peers = list(year = last, code = p$code, tfr = round(p$tfr, 2), source = p$source),
    covid_dip_pct = round(100 * (sum(dip$births) / sum(dip$expected) - 1), 1),
    provenance = list(sources = sources, caveats = c("before_1975_lower_quality"))
  )
}

# F02: change in births between two years, split into the number of women,
# their ages and the rates at each age. Births to resident mothers aged 15-49.
figure_f02 <- function(split, over40, sources) {
  x <- split[order(from)]
  stopifnot(all(abs(x$women + x$age_mix + x$rates - x$change) < 1e-6), length(unique(x$to)) == 1L)
  list(
    id = "f02", tier = "component", kind = "observed", units = list(births = "births"),
    to = x$to[1], from = x$from, births_from = round(x$births_from), births_to = round(x$births_to[1]),
    women = round(x$women), age_mix = round(x$age_mix), rates = round(x$rates),
    # Women 15-49 who are 40 or over, out of 100: why an older age mix means fewer births.
    over40_from = round(100 * over40[match(x$from, year), over40], 1), over40_to = round(100 * over40[year == x$to[1], over40], 1),
    provenance = list(sources = sources, caveats = c("resident_mothers_15_49"))
  )
}

# F04: children per woman and the band of timing-adjusted figures.
figure_f04 <- function(timing, sources) {
  b <- timing$band[order(year)]
  list(
    id = "f04", tier = "component", units = list(tfr = "children per woman", low = "children per woman", high = "children per woman"),
    year = b$year, tfr = round(b$tfr, 3), low = round(b$adj_low, 3), high = round(b$adj_high, 3),
    # Years where only one method is available, so there is no range to show.
    single = b$year[b$n_methods == 1L],
    provenance = list(sources = sources, caveats = c("timing_adjustment_modelled"))
  )
}

# F06: for every pair of birth years, the part of the change in completed
# fertility due to childlessness. The rest is due to smaller families.
# none[[i]][[j]] is for year[i] -> year[i + j]. Four decimals, so that the
# differences the site works out round to the same figures as the text tokens.
figure_f06 <- function(family_sizes, sources) {
  lev <- family_sizes[role == "level"][order(birth_year)]
  y <- lev$birth_year
  i <- seq_len(length(y) - 1L)
  pairs <- none_fewer(family_sizes[role == "level"], unlist(lapply(i, function(a) lapply(y[(a + 1L):length(y)], function(b) c(y[a], b))), recursive = FALSE))
  stopifnot(nrow(pairs) == length(y) * (length(y) - 1) / 2, all(abs(pairs$none + pairs$fewer - pairs$change) < 1e-9))
  list(
    id = "f06", tier = "component", units = list(ccf = "children per woman", none = "children per woman"),
    year = y, ccf = round(lev$ccf, 4), kind = lev$status,
    # Women with no children, as a share: the mean per mother is ccf / (1 - childless).
    childless = round(lev$none, 4),
    none = lapply(i, function(a) I(round(pairs[from == y[a]][order(to), none], 4))),
    provenance = list(sources = sources, caveats = c("survey_calibrated_to_register"))
  )
}

# F07: women out of 100 still childless at each age, by birth year. Rows end
# at the last age every woman of that birth year had reached by the latest year.
figure_f07 <- function(childless, sources) {
  x <- childless[order(birth_year, age)]
  by <- split(x, x$birth_year)
  stopifnot(all(vapply(by, function(d) identical(as.integer(d$age), min(x$age):max(d$age)), logical(1))))
  list(
    id = "f07", tier = NA, kind = "modelled", units = list(childless = "percent of women"),
    year = as.integer(names(by)), first_age = min(x$age),
    childless = unname(lapply(by, function(d) I(round(100 * d$childless, 2)))),
    provenance = list(sources = sources, caveats = c("register_first_births_adjusted_to_census"))
  )
}

# F08: childlessness and children per woman by education, for groups of birth
# years from `base` to `last`. `scenario` gives every group the education mix of `base`.
figure_f08 <- function(pooled, split, sources, base = "1941-1945", last = "1974-1980") {
  edu <- c("low", "medium", "high")
  x <- pooled[version %in% c("census", "calibrated") & group >= base & group <= last][order(group, match(edu3, edu))]
  g <- unique(x$group)
  stopifnot(nrow(x) == 3L * length(g), all(x[, abs(sum(share) - 1), by = group]$V1 < 1e-9))
  by_edu <- function(col, digits, k = 1) unname(lapply(split(x[[col]], x$group), function(v) round(k * v, digits)))
  total <- function(col, mix) unname(vapply(split(x, x$group), function(d) sum(d[[col]] * mix(d)), numeric(1)))
  own <- function(d) d$share
  first <- function(d) x[group == base, share]
  parts <- split[from == base & to == last]
  list(
    id = "f08", tier = "correlate", units = list(none = "percent of women", ccf = "children per woman", share = "percent of women"),
    edu = edu,
    from = as.integer(substr(g, 1, 4)), to = as.integer(substr(g, 6, 9)),
    kind = ifelse(x[, .SD[1], by = group]$version == "calibrated", "modelled", "observed"),
    share = by_edu("share", 2, 100), women = by_edu("women", 0),
    none = list(edu = by_edu("none", 2, 100), all = round(100 * total("none", own), 2), scenario = round(100 * total("none", first), 2),
                mix = round(100 * parts[measure == "none", mix], 1), within = round(100 * parts[measure == "none", within], 1)),
    ccf = list(edu = by_edu("ccf", 2), all = round(total("ccf", own), 2), scenario = round(total("ccf", first), 2),
               mix = round(parts[measure == "ccf", mix], 2), within = round(parts[measure == "ccf", within], 2)),
    provenance = list(sources = sources, caveats = c("survey_calibrated_to_register", "correlate_not_cause", "scenario_modelled"))
  )
}

# F09: women born abroad. Regions as in METHODOLOGY section 8.
F09_REGIONS <- c(abroad = "Extranjero", africa = "\u00c1frica", south_america = "Sudam\u00e9rica", central_america = "Centro Am\u00e9rica y Caribe",
                 north_america = "Am\u00e9rica del Norte", asia = "Asia", europe = "Europa sin Espa\u00f1a")
# INE's country names to ISO codes; the site names them in each language.
ISO2 <- c(
  Alemania = "DE", Argelia = "DZ", Argentina = "AR", Bangladesh = "BD", "B\u00e9lgica" = "BE", Bolivia = "BO", Brasil = "BR", Bulgaria = "BG",
  Chile = "CL", China = "CN", Colombia = "CO", Cuba = "CU", Ecuador = "EC", "Estados Unidos de Am\u00e9rica" = "US", Filipinas = "PH",
  Francia = "FR", Gambia = "GM", Ghana = "GH", "Guinea Ecuatorial" = "GQ", Honduras = "HN", India = "IN", Italia = "IT", Mali = "ML",
  Marruecos = "MA", Moldavia = "MD", "M\u00e9xico" = "MX", Nicaragua = "NI", Nigeria = "NG", "Pakist\u00e1n" = "PK", Paraguay = "PY",
  "Pa\u00edses Bajos" = "NL", "Per\u00fa" = "PE", Polonia = "PL", Portugal = "PT", "Reino Unido" = "GB", "Rep\u00fablica Dominicana" = "DO",
  "Ruman\u00eda" = "RO", Rusia = "RU", Senegal = "SN", Suiza = "CH", Ucrania = "UA", Uruguay = "UY", Venezuela = "VE")

figure_f09 <- function(shares, contribution, region_tfr, country_tfr, sources, before = 2010L) {
  s <- shares[order(year)]; co <- contribution[order(year)]
  one <- function(r) { d <- region_tfr[region == r][order(year)]; stopifnot(identical(d$year, co$year)); round(d$tfr, 2) }
  last <- max(country_tfr$win)
  k <- merge(country_tfr[win == last & shown == TRUE, .(category, to = tfr, births)],
             country_tfr[win == before & shown == TRUE, .(category, from = tfr)], by = "category", all.x = TRUE)[order(-births)]
  k[, iso := unname(ISO2[category])]
  if (anyNA(k$iso)) stop("No ISO code for: ", paste(k[is.na(iso), category], collapse = ", "))
  list(
    id = "f09", tier = "component", units = list(share = "percent of births", tfr = "children per woman"),
    # Out of 100, and as births: the few with no birthplace or nationality are spread pro rata.
    births = list(year = s$year, total = s$births, foreign = round(100 * s$foreign_nat, 1), abroad = round(100 * s$born_abroad, 1),
                  foreign_births = round(s$births * s$foreign_nat), abroad_births = round(s$births * s$born_abroad)),
    year = co$year, all = round(co$tfr_all, 4), spain = round(co$tfr_spain_born, 4), contribution = round(co$contribution, 4),
    tfr = lapply(F09_REGIONS, one),
    # Three-year windows; a country needs 1,000 births in a window to be shown.
    countries = list(before = c(before - 2L, before), latest = c(last - 2L, last), iso = k$iso, births = k$births, from = round(k$from, 2), to = round(k$to, 2),
                     # Women born in Spain over the same two windows.
                     spain = round(c(mean(co[year %in% (before - 2L):before, tfr_spain_born]), mean(co[year > last - 3L, tfr_spain_born])), 2)),
    provenance = list(sources = sources, caveats = c("foreign_nationals_before_2007", "padron_2025"))
  )
}

# F12: children per woman, mean age at birth and share of births to mothers
# born abroad, by autonomous community. Code 0 is the whole of Spain.
figure_f12 <- function(regions, sources) {
  x <- regions[order(ccaa_code, year)]
  y <- unique(x$year); code <- unique(x$ccaa_code)
  stopifnot(nrow(x) == length(y) * length(code), !anyNA(x$tfr), !anyNA(x$mab))
  m <- function(v) unname(lapply(split(v, x$ccaa_code), as.numeric))
  list(
    id = "f12", tier = NA, units = list(tfr = "children per woman", mab = "years", abroad = "percent of births"),
    year = y, code = code, tfr = m(x$tfr), mab = m(round(x$mab, 1)), abroad = m(round(100 * x$born_abroad_share, 2)),
    provenance = list(sources = sources, caveats = c("padron_2025"))
  )
}

# F10: the number of children women wanted and, at 40-49, how many they have;
# and why those who have fewer say they do. Housing and preference are too few
# to show on their own, so they count under "other".
F10_REASONS <- c(health = "Health and age", worklife = "Work-life", money = "Money", partner = "Partner", later = "Still intends", other = "Other")
# Spain-born women aged 40-49 in each survey: the children they want and the
# ones they have, by family size and on average.
figure_f10 <- function(gap40, reasons, sources) {
  g <- gap40[women_group == "spain_born" & version == "calibrated"][order(survey)]
  r <- data.table::copy(reasons)[category %in% c("Housing", "Preference"), category := "Other"][, .(share = sum(share)), by = .(survey, category)]
  stopifnot(identical(g$survey, c(1999L, 2018L, 2025L)), all(r$category %in% F10_REASONS))
  sizes <- function(v) lapply(g[[v]], function(x) round(100 * x, 2))
  margin <- vapply(2:3, function(i) change_margin(g[i - 1L], g[i]), numeric(4))
  # Two decimals, so that the whole numbers on the chart round the same as the text.
  share <- function(y) round(100 * r[survey == y][match(F10_REASONS, category), share], 2)
  list(
    id = "f10", tier = NA, units = list(mean = "children per woman", sizes = "percent of women", gap = "children per woman", reasons = "percent of women"),
    year = g$survey, kind = g$status,
    wanted = list(sizes = sizes("wanted_sizes"), mean = round(g$mean_desired, 4)),
    have = list(sizes = sizes("have_sizes"), mean = round(g$mean_children, 4)),
    gap = round(g$gap, 4),
    # Changes between surveys smaller than this can be down to the samples (95%):
    # the smallest and the largest margin, in points.
    margin = round(100 * range(margin), 1),
    reasons = list(id = names(F10_REASONS), before = share(2018L), latest = share(2025L)),
    provenance = list(sources = sources, caveats = c("survey_1999_matched_to_census_2011", "surveys_2018_2025_calibrated_to_register", "reported_reasons_not_effects"))
  )
}

# The reader's card: children per woman so far at each exact age, by birth year.
# Women born in Spain. All births count, whatever their order, so nothing needs
# adjusting. As in F07, exact age a is the mean of the two year-ends around it.
figure_born <- function(cum, sources, years = 1960:2005, ages = 20:45) {
  x <- data.table::copy(cum[cohort %in% years])[order(cohort, age)]
  x[, so_far := (cum_spain_born + data.table::shift(cum_spain_born)) / 2, by = cohort]
  x <- x[age %in% ages]
  by <- split(x, x$cohort)
  stopifnot(identical(as.integer(names(by)), years), !anyNA(x$so_far),
            all(vapply(by, function(d) identical(as.integer(d$age), min(ages):max(d$age)), logical(1))))
  list(
    id = "born", tier = NA, kind = "observed", units = list(children = "children per woman so far"),
    year = years, first_age = min(ages), children = unname(lapply(by, function(d) I(round(d$so_far, 3)))),
    provenance = list(sources = sources, caveats = c("spain_born_by_nationality_2002_2006", "all_women_before_2002"))
  )
}

# The methodology page: the checks against other sources, the two family-size
# versions of the adjusted years, and every source with the figures that use it.
methods_page <- function(gates, calibration, childless_check, factors, family_sizes, figures) {
  gate <- function(src, m) { g <- gates[source == src & measure == m]; stopifnot(nrow(g) == 1L, g$passed == g$n); list(n = g$n, max_diff = signif(g$max_abs_diff, 2)) }
  back <- calibration[is.na(year)]
  size <- function(v) back[match(sprintf("Calibrated survey share (%s)", c("none", "one", "two", "three_plus")), measure)][[v]]
  ck <- childless_check[, .(n = .N, mean_diff = round(100 * mean(diff), 1), max_diff = round(100 * max(abs(diff)), 1)), by = .(age, source)]
  late <- factors[birth_year %in% FACTOR_LATE, own]
  parsed <- lapply(figures, jsonlite::fromJSON, simplifyVector = FALSE)
  src <- data.table::rbindlist(lapply(parsed, function(f) data.table::rbindlist(lapply(f$provenance$sources, function(s)
    data.table::data.table(figure = f$id, group = s$group, citation = s$citation, licence = s$licence, retrieved = s$retrieved, urls = list(unlist(s$urls)))))))
  list(
    checks = list(
      children_per_woman = gate("INE 1407", "children per woman, all"), mean_age = gate("INE 1579", "mean age at birth, all"),
      births = gate("INE 58930", "births, total"), cohort = gate("HFD ccfrVH", "Cohort fertility at 45"),
      # Women by age and number of children, in percent: both surveys against INE's tables.
      surveys = { g <- gates[source %in% c("INE 30239", "INE EF2025 annex, sheet 1")]; stopifnot(data.table::uniqueN(g$source) == 2L, all(g$passed == g$n))
                  list(n = sum(g$n), max_diff = signif(max(g$max_abs_diff), 2)) },
      childless_45 = as.list(ck[age == 45L & source == "census_2011", .(n, mean_diff, max_diff)]),
      childless_35 = as.list(ck[age == 35L & source == "survey_2018", .(n, mean_diff, max_diff)]),
      childless_35_2025 = as.list(ck[age == 35L & source == "survey_2025", .(n, mean_diff, max_diff)])),
    # Women born 1962-1966, in both sources: none, one, two, three or more, out of 100.
    backtest = list(census = round(size("reference"), 1), survey = round(size("unadjusted"), 1), adjusted = round(size("ours"), 1)),
    first_birth_factor = list(mean = round(mean(late), 3), min = round(min(late), 3), max = round(max(late), 3)),
    # Women per birth year behind each survey level.
    survey_women_per_year = as.list(vapply(SURVEY_LEVELS, function(s) as.integer(round(family_sizes[role == "level" & source == s, mean(women)], -1)), 1L)),
    sources = unname(lapply(split(src, src$group), function(s) list(
      group = s$group[1], citation = sub("{date}", max(s$retrieved), s$citation[1], fixed = TRUE), licence = s$licence[1],
      retrieved = max(s$retrieved), urls = as.list(sort(unique(unlist(s$urls)))), figures = I(sort(unique(s$figure))))))
  )
}

write_methods <- function(x, path = file.path(WEB_DIR, "meta/methods.json")) {
  writeLines(jsonlite::toJSON(x, auto_unbox = TRUE, pretty = TRUE, digits = NA), path, useBytes = TRUE)
  path
}

write_figure <- function(fig, dir = file.path(WEB_DIR, "figures")) {
  dir.create(dir, recursive = TRUE, showWarnings = FALSE)
  path <- file.path(dir, paste0(fig$id, ".json"))
  writeLines(jsonlite::toJSON(fig, auto_unbox = TRUE, digits = NA, na = "null"), path, useBytes = TRUE)
  path
}

write_manifest <- function(files, path = file.path(WEB_DIR, "manifest.json")) {
  m <- lapply(sort(files), function(f) {
    raw <- readBin(f, "raw", file.size(f))
    list(path = sub(paste0("^", WEB_DIR, "/"), "", f), bytes = length(raw),
         gzip = length(memCompress(raw, "gzip")), budget_gzip = FIGURE_BUDGET_GZ,
         sha256 = digest::digest(f, algo = "sha256", file = TRUE))
  })
  gz <- vapply(m, `[[`, numeric(1), "gzip")
  if (any(gz > FIGURE_BUDGET_GZ)) stop("Over the size budget: ", paste(vapply(m[gz > FIGURE_BUDGET_GZ], `[[`, "", "path"), collapse = ", "))
  if (sum(gz) > TOTAL_BUDGET_GZ) stop("The release is over its total size budget")
  writeLines(jsonlite::toJSON(list(version = "v1", budget_gzip_total = TOTAL_BUDGET_GZ, files = m),
                              auto_unbox = TRUE, pretty = TRUE, digits = NA), path, useBytes = TRUE)
  path
}
