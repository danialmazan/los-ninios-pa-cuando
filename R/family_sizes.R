# Family sizes by birth year (F05 "100 women") and their calibration.
#
# Censuses give the levels for women born up to 1966. Surveys give them for
# women born 1967 on, with each birth year's weights tilted so that the mean
# number of biological children equals the register's completed fertility for
# Spain-born women (ADR 0002, amended 9 December 2026). Calibrated shares are
# Modelled; the unadjusted survey shares are the other edge of their range.

# Shares with 0, 1, 2 and 3+ children, the mean (completed fertility) and the
# mean number of children beyond the third among women with 3+ (m3).
# Standard errors are weights-only linearisation of a ratio estimator.
family_size_summary <- function(k, w) {
  W <- sum(w)
  p <- function(y) sum(w * y) / W
  se <- function(y) { m <- p(y); sqrt(sum((w * (y - m))^2)) / W }
  three <- k >= 3L
  data.table::data.table(
    women = length(k),
    none = p(k == 0L), one = p(k == 1L), two = p(k == 2L), three_plus = p(three),
    ccf = p(k), m3 = if (any(three)) sum(w[three] * (k[three] - 3L)) / sum(w[three]) else NA_real_,
    se_none = se(k == 0L), se_one = se(k == 1L), se_two = se(k == 2L),
    se_three_plus = se(three), se_ccf = se(k)
  )
}

# Exponential tilting: w * exp(lambda * k), rescaled to the same total, with
# lambda chosen so the weighted mean of k equals target. It is the smallest
# change to the weights (in Kullback-Leibler terms) that hits the target.
tilt_weights <- function(k, w, target) {
  kc <- k - mean(k)
  f <- function(l) sum(w * exp(l * kc) * k) / sum(w * exp(l * kc)) - target
  if (target <= min(k) || target >= max(k)) stop("target outside the range of k")
  l <- stats::uniroot(f, c(-10, 10), tol = 1e-12)$root
  w2 <- w * exp(l * kc)
  list(weights = w2 * sum(w) / sum(w2), lambda = l)
}

# Women of one source who count for completed family size: Spain-born, aged
# 45+ at interview (44+ for the youngest birth year a survey covers, so that
# the register target runs to the same year), children recorded.
completed_women <- function(w, min_age = 45L) {
  w[born_abroad %in% FALSE & !is.na(children) & !is.na(birth_year) & age >= min_age]
}

# Observed family sizes by birth year for one source.
observed_family_sizes <- function(w, source, years, min_age = 45L) {
  w <- completed_women(w, min_age)[birth_year %in% years]
  w[, family_size_summary(children, weight), by = birth_year][, source := source][]
}

# Survey family sizes by birth year, raw and calibrated to the register.
# target: birth_year, ccf (register, Spain-born women, cumulated to the
# interview year or age 45, whichever comes first).
calibrated_family_sizes <- function(w, source, years, target, min_age = 44L) {
  w <- completed_women(w, min_age)[birth_year %in% years]
  data.table::rbindlist(lapply(sort(unique(w$birth_year)), function(y) {
    d <- w[birth_year == y]
    tg <- target[birth_year == y, ccf]
    if (length(tg) != 1L || is.na(tg)) return(NULL)
    t <- tilt_weights(d$children, d$weight, tg)
    raw <- family_size_summary(d$children, d$weight)
    cal <- family_size_summary(d$children, t$weights)
    rbind(raw[, `:=`(version = "survey", lambda = 0)],
          cal[, `:=`(version = "calibrated", lambda = t$lambda)])[, `:=`(birth_year = y, source = source, target = tg)]
  }))
}

# Register target for a survey: Spain-born cohort fertility cumulated to the
# year before the interview or to age 45, whichever comes first. For birth
# years before 1960 the register does not start early enough; HFD's all-women
# figure stands in (immigration was negligible for those women's births).
register_target <- function(cum, ccf, survey_year, years) {
  ours <- cum[cohort %in% years & age == pmin(45L, survey_year - cohort), .(birth_year = cohort, ccf = cum_spain_born)]
  old <- ccf[birth_year %in% setdiff(years, ours$birth_year) & !is.na(ccf_hfd), .(birth_year, ccf = ccf_hfd)]
  rbind(ours, old)[order(birth_year)]
}

# Which source gives the level for each birth year. Where two censuses cover
# the same women, the one taken nearer to age 45 is used: the 1991 census for
# women born up to 1945 (aged 45-80 then), the 2011 census for 1946-1966. The
# other census is kept as a check. At ages 65+ the 2011 census gives about
# 0.06 fewer children than the register and 1-3 points more childlessness
# than the 1991 census for the same women.
#
# Women born 1970-1973 are in both surveys (aged 45-48 in 2018 and 52-55 in
# 2025), which are combined: about 770 women per birth year instead of 430.
FAMILY_SIZE_LEVELS <- list(
  census_1991 = 1907:1945,
  census_2011 = 1946:1966,
  survey_2018 = 1967:1969,
  surveys_2018_2025 = 1970:1973,
  survey_2025 = 1974:1980
)
SURVEY_LEVELS <- c("survey_2018", "surveys_2018_2025", "survey_2025")

# The Spain-born women behind the survey levels, one row per woman, with the
# source of their birth year's level and calibrated weights. Where two surveys
# are combined, each counts in proportion to its number of women, and the
# total is the mean of the two, so birth years keep their size when pooled.
survey_level_women <- function(ef18, ef25, target, levels = FAMILY_SIZE_LEVELS) {
  cols <- c("survey", "birth_year", "age", "born_abroad", "edu3", "children", "weight")
  take <- function(w, years) completed_women(w, 44L)[birth_year %in% years, ..cols]
  x <- rbind(take(ef18, c(levels$survey_2018, levels$surveys_2018_2025)),
             take(ef25, c(levels$surveys_2018_2025, levels$survey_2025)))
  x[, source := names(levels)[vapply(birth_year, function(y) which(vapply(levels, function(l) y %in% l, TRUE)), 1L)]]
  x[, `:=`(n_s = .N, w_s = sum(weight)), by = .(birth_year, survey)]
  x[, `:=`(n = .N, total = sum(unique(w_s)) / data.table::uniqueN(survey)), by = birth_year]
  x[, weight := weight / w_s * n_s / n * total][, c("n_s", "w_s", "n", "total") := NULL]
  x <- calibrate_by_year(x, target)
  stopifnot(!anyNA(x$weight_cal))
  x[]
}

# All family-size rows by birth year. role: "level" is the series shown;
# "range" is the unadjusted survey edge of a Modelled level; "check" rows are
# other sources for the same women (incl. the calibration back-test years).
family_sizes_by_cohort <- function(cen91, cen11, ef18, ef25, pooled, target, levels = FAMILY_SIZE_LEVELS) {
  c91 <- observed_family_sizes(cen91, "census_1991", 1905:1946)[, version := "census"]
  c11 <- observed_family_sizes(cen11, "census_2011", 1925:1966)[, version := "census"]
  # The 2018 survey also for 1962-1966 (the back-test), and each survey alone
  # for 1970-1973, as checks.
  s18 <- calibrated_family_sizes(ef18, "survey_2018", 1962:1973, target)
  both <- calibrated_family_sizes(pooled, "surveys_2018_2025", levels$surveys_2018_2025, target)
  s25 <- calibrated_family_sizes(ef25, "survey_2025", 1970:1980, target)
  x <- data.table::rbindlist(list(c91, c11, s18, both, s25), fill = TRUE)
  x[, role := "check"]
  for (s in names(levels)) {
    x[source == s & birth_year %in% levels[[s]] & version %in% c("census", "calibrated"), role := "level"]
    x[source == s & birth_year %in% levels[[s]] & version == "survey", role := "range"]
  }
  x[, status := data.table::fifelse(version == "calibrated", "modelled", "observed")]
  data.table::setcolorder(x, c("birth_year", "source", "version", "role", "status"))
  x[order(birth_year, source, version)]
}

# Back-test of the calibration: women born 1962-1966 are in both the 2018
# survey and the 2011 census. The survey is calibrated exactly as for later
# birth years and its shares are compared with the census, by birth year and
# pooled. Single years have about 450 women (a share's standard error is about
# 2 points), so the gate applies to the pooled five years: 3 points per share.
calibration_backtest <- function(fs, years = 1962:1966, tol = 3) {
  shares <- c("none", "one", "two", "three_plus")
  s <- fs[source == "survey_2018" & birth_year %in% years]
  c <- fs[source == "census_2011" & birth_year %in% years]
  pool <- function(d) d[, c(list(birth_year = NA_integer_, women = sum(women)),
                            lapply(.SD, function(v) weighted.mean(v, women))),
                        .SDcols = shares, by = intersect("version", names(d))]
  s <- rbind(s[, c("birth_year", "version", "women", shares), with = FALSE], pool(s), use.names = TRUE)
  c <- rbind(c[, c("birth_year", "women", shares), with = FALSE], pool(c)[, version := NULL], use.names = TRUE)
  s <- data.table::melt(s, id.vars = c("birth_year", "version"), measure.vars = shares)
  c <- data.table::melt(c, id.vars = "birth_year", measure.vars = shares, value.name = "census")
  d <- merge(s, c, by = c("birth_year", "variable"))
  d <- data.table::dcast(d, birth_year + variable + census ~ version, value.var = "value")
  d[, .(year = birth_year, measure = paste0("Calibrated survey share (", variable, ")"),
        ours = 100 * calibrated, reference = 100 * census, source = "Census 2011 (born 1962-66)",
        diff = 100 * (calibrated - census), tolerance = data.table::fifelse(is.na(birth_year), tol, Inf),
        pass = is.na(birth_year) & abs(100 * (calibrated - census)) <= tol | !is.na(birth_year),
        unadjusted = 100 * survey)]
}

# Parity progression terms: CCF = p0 * (1 + p1 * (1 + p2 * (1 + m3))).
ppr_terms <- function(none, one, two, three_plus, m3) {
  ever <- 1 - none
  data.table::data.table(p0 = ever, p1 = (two + three_plus) / ever,
                         p2 = three_plus / (two + three_plus), m3 = m3)
}
ccf_from_ppr <- function(p0, p1, p2, m3) p0 * (1 + p1 * (1 + p2 * (1 + m3)))

# Shapley decomposition of the change in CCF between two sets of terms. Each
# term's share is its marginal effect averaged over every order of change.
shapley_ccf <- function(a, b) {
  terms <- c("p0", "p1", "p2", "m3")
  n <- length(terms)
  combos <- as.matrix(expand.grid(rep(list(0:1), n)))
  val <- apply(combos, 1, function(z) {
    v <- ifelse(z == 1, unlist(b[, ..terms]), unlist(a[, ..terms]))
    ccf_from_ppr(v[1], v[2], v[3], v[4])
  })
  key <- apply(combos, 1, paste, collapse = "")
  names(val) <- key
  phi <- sapply(seq_len(n), function(i) {
    others <- combos[combos[, i] == 0, , drop = FALSE]
    sum(apply(others, 1, function(z) {
      s <- sum(z)
      with_i <- z; with_i[i] <- 1
      factorial(s) * factorial(n - s - 1) / factorial(n) *
        (val[paste(with_i, collapse = "")] - val[paste(z, collapse = "")])
    }))
  })
  names(phi) <- terms
  phi
}

# None and Fewer between pairs of birth years, from the level rows (and from
# the unadjusted survey where a level is Modelled, as the other edge).
none_fewer <- function(fs, pairs) {
  lv <- fs[role %in% c("level", "range")]
  data.table::rbindlist(lapply(pairs, function(p) {
    a <- lv[birth_year == p[1]]; b <- lv[birth_year == p[2]]
    if (!nrow(a) || !nrow(b)) return(NULL)
    data.table::rbindlist(lapply(seq_len(nrow(b)), function(j) {
      bj <- b[j]; ai <- a[role == "level"][1]
      ta <- ppr_terms(ai$none, ai$one, ai$two, ai$three_plus, ai$m3)
      tb <- ppr_terms(bj$none, bj$one, bj$two, bj$three_plus, bj$m3)
      phi <- shapley_ccf(ta, tb)
      data.table::data.table(
        from = p[1], to = p[2], to_version = bj$version,
        ccf_from = ai$ccf, ccf_to = bj$ccf, change = bj$ccf - ai$ccf,
        none = phi[["p0"]], fewer = sum(phi[c("p1", "p2", "m3")]),
        fewer_second = phi[["p1"]], fewer_third = phi[["p2"]], fewer_large = phi[["m3"]]
      )
    }))
  }))
}
