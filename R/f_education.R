# F08: completed fertility and childlessness by education (METHODOLOGY §9).
#
# Spain-born women aged 45+, education measured at the census or survey date
# and treated as final. Sources by birth year follow F05: census 1991 up to
# 1945, census 2011 for 1946-1966, and the 2018 and 2025 surveys from 1967 on,
# with the register-calibrated weights (Modelled).

edu_rows <- function(w, source, years, weight = "weight", min_age = 45L) {
  d <- w[born_abroad %in% FALSE & !is.na(children) & !is.na(edu3) & birth_year %in% years & age >= min_age]
  d[, wt := .wcol, env = list(.wcol = as.name(weight))]
  out <- d[, .(women = .N, w = sum(wt), ccf = sum(wt * children) / sum(wt),
               none = sum(wt * (children == 0L)) / sum(wt)), by = .(birth_year, edu3)]
  out[, share := w / sum(w), by = birth_year]
  out[, `:=`(source = source, w = NULL)][order(birth_year, edu3)]
}

# By single birth year, from each level source. The survey rows also come
# unadjusted, as the other edge of the Modelled range.
education_by_cohort <- function(cen91, cen11, surveys, levels = FAMILY_SIZE_LEVELS) {
  years <- unlist(levels[SURVEY_LEVELS])
  rbind(
    edu_rows(cen91, "census_1991", levels$census_1991)[, version := "census"],
    edu_rows(cen11, "census_2011", levels$census_2011)[, version := "census"],
    edu_rows(surveys, "surveys", years, "weight_cal", 44L)[, version := "calibrated"],
    edu_rows(surveys, "surveys", years, "weight", 44L)[, version := "survey"]
  )[, status := data.table::fifelse(version == "calibrated", "modelled", "observed")][]
}

# Birth years pooled into groups (survey years need pooling: about 140 women
# per level and year).
EDU_GROUPS <- list(`1911-1915` = 1911:1915, `1916-1920` = 1916:1920, `1921-1925` = 1921:1925,
                   `1926-1930` = 1926:1930, `1931-1935` = 1931:1935, `1936-1940` = 1936:1940,
                   `1941-1945` = 1941:1945, `1946-1950` = 1946:1950, `1951-1955` = 1951:1955,
                   `1956-1960` = 1956:1960, `1961-1966` = 1961:1966, `1967-1973` = 1967:1973,
                   `1974-1980` = 1974:1980)
education_pooled <- function(cen91, cen11, surveys) {
  grp <- function(w, source, years, weight, version, min_age = 45L) {
    d <- w[born_abroad %in% FALSE & !is.na(children) & !is.na(edu3) & birth_year %in% years & age >= min_age]
    d[, wt := .wcol, env = list(.wcol = as.name(weight))]
    d[, group := names(EDU_GROUPS)[vapply(birth_year, function(y) which(vapply(EDU_GROUPS, function(g) y %in% g, TRUE)), 1L)]]
    out <- d[, .(women = .N, w = sum(wt), ccf = sum(wt * children) / sum(wt),
                 none = sum(wt * (children == 0L)) / sum(wt),
                 se_none = sqrt(sum((wt * ((children == 0L) - sum(wt * (children == 0L)) / sum(wt)))^2)) / sum(wt)),
             by = .(group, edu3)]
    out[, share := w / sum(w), by = group][, `:=`(source = source, version = version, w = NULL)][]
  }
  lv <- FAMILY_SIZE_LEVELS
  rbind(grp(cen91, "census_1991", intersect(lv$census_1991, 1911:1945), "weight", "census"),
        grp(cen11, "census_2011", lv$census_2011, "weight", "census"),
        grp(surveys, "surveys", unlist(lv[SURVEY_LEVELS]), "weight_cal", "calibrated", 44L),
        grp(surveys, "surveys", unlist(lv[SURVEY_LEVELS]), "weight", "survey", 44L))[order(group, edu3)]
}

# Kitagawa split of a change between two groups of birth years into the
# education mix and the change within each level. measure: "ccf" or "none".
education_mix_split <- function(ep, pairs, measure = c("ccf", "none")) {
  measure <- match.arg(measure)
  lv <- ep[version %in% c("census", "calibrated")]
  data.table::rbindlist(lapply(pairs, function(p) {
    x <- merge(lv[group == p[1]], lv[group == p[2]], by = "edu3", suffixes = c("_a", "_b"))
    va <- x[[paste0(measure, "_a")]]; vb <- x[[paste0(measure, "_b")]]
    data.table::data.table(from = p[1], to = p[2], measure = measure,
                           value_from = sum(x$share_a * va), value_to = sum(x$share_b * vb),
                           mix = sum((x$share_b - x$share_a) * (va + vb) / 2),
                           within = sum((x$share_a + x$share_b) / 2 * (vb - va)))
  }))
}

# Scenario: the education mix of one group of birth years with the fertility
# of each level in another. Modelled.
education_mix_scenario <- function(ep, mix_from = "1941-1945", rates_from = "1974-1980") {
  lv <- ep[version %in% c("census", "calibrated")]
  m <- lv[group == mix_from, .(edu3, share_mix = share)]
  r <- lv[group == rates_from, .(edu3, ccf, none, share)]
  x <- merge(m, r, by = "edu3")
  data.table::data.table(mix_from = mix_from, rates_from = rates_from,
                         ccf_actual = sum(x$share * x$ccf), ccf_scenario = sum(x$share_mix * x$ccf),
                         none_actual = sum(x$share * x$none), none_scenario = sum(x$share_mix * x$none))
}
