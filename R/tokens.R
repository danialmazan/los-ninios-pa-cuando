# Token table (exports/web/v1/meta/tokens.json): every number used in the
# text, formatted for Spanish and English, with its source target and status.
# Spanish: decimal comma, dot for thousands, a space before %. English:
# decimal point, comma for thousands.

fmt_num <- function(x, digits, lang) {
  formatC(x, format = "f", digits = digits, big.mark = if (lang == "es") "." else ",",
          decimal.mark = if (lang == "es") "," else ".")
}

tok <- function(id, value, unit = c("number", "percent", "children", "years", "year"), digits = 0L,
                source, status = "observed", provisional = FALSE) {
  unit <- match.arg(unit)
  v <- if (unit == "percent") 100 * value else value
  es <- fmt_num(v, digits, "es"); en <- fmt_num(v, digits, "en")
  if (unit == "year") { es <- en <- as.character(value) }
  if (unit == "percent") { es <- paste0(es, " %"); en <- paste0(en, "%") }
  data.table::data.table(id = id, value = round(v, digits + 2L), unit = unit, es = es, en = en,
                         source = source, status = status, provisional = provisional)
}

REPLACEMENT <- 2.1
BASE_BORN <- 1980L # women compared with those born in 1940: a round year, and the last one with family sizes
BASE_YEAR <- 1980L # the last year at replacement level, and a round one (docs/DECISIONS.md, Years)

build_tokens <- function(f01_long_run, period, f02_split, f03_tails, f03_percentiles, f04_timing,
                         family_sizes, none_fewer_pairs, f08_pooled, f08_split, f09_shares,
                         f09_contribution, f09_mix, f10_desired, f10_gap40, f12_regions, asfr_by_age,
                         f01_peers, f07_childless, f10_reasons, f08_scenario, boys_per_100) {
  lr <- f01_long_run; last <- max(lr$year)
  lr75 <- lr[year >= 1975L]
  fs <- family_sizes[role == "level"]
  lvl <- function(y, v) fs[birth_year == y][[v]]
  nf <- none_fewer_pairs[from == 1940L & to == BASE_BORN & to_version == "calibrated"]
  split80 <- f02_split[from == BASE_YEAR]
  band <- f04_timing$band
  pct <- f03_percentiles
  ep <- f08_pooled[version %in% c("census", "calibrated")]
  ed <- f08_split[from == "1941-1945" & to == "1974-1980"]
  sh <- f09_shares; ct <- f09_contribution
  g18 <- f10_gap40[survey == 2018L & women_group == "spain_born" & version == "calibrated"]
  g99 <- f10_gap40[survey == 1999L & women_group == "spain_born" & version == "calibrated"]
  des <- f10_desired
  g25 <- f10_gap40[survey == 2025L & women_group == "spain_born" & version == "calibrated"]
  rs <- f10_reasons
  ch <- f07_childless
  at35 <- ch[age == 35L][order(birth_year)]
  born <- function(y, a) ch[birth_year == y & age == a, childless]
  mothers <- function(y) lvl(y, "ccf") / (1 - lvl(y, "none"))
  pr <- f01_peers[year == 2024L]
  reg <- f12_regions[year == last & ccaa_code %in% 1:19]
  edu <- function(g, e, v) ep[group == g & edu3 == e][[v]]
  # The age with most births per woman, for the worked example of how children per woman is calculated.
  top <- asfr_by_age[year == last][which.max(asfr)]
  stopifnot(lr[tfr >= REPLACEMENT, max(year)] == BASE_YEAR)
  rbind(
    tok("latest_year", last, "year", source = "f01_long_run"),
    tok("tfr_latest", lr[year == last, tfr], "children", 2L, "f01_long_run (INE 1407)"),
    tok("births_latest", lr[year == last, births], "number", 0L, "f01_long_run"),
    tok("tfr_1975", lr[year == 1975L, tfr], "children", 2L, "f01_long_run (INE 1407)"),
    tok("tfr_min_value", min(lr75$tfr), "children", 2L, "f01_long_run (INE 1407)"),
    tok("tfr_min_year", lr75[which.min(tfr), year], "year", source = "f01_long_run"),
    tok("mab_latest", period[order == 0L & year == last, mab], "years", 1L, "period"),
    tok("births_drop_1980", -round(split80$change, -3), "number", 0L, "f02_split"),
    tok("births_drop_1980_pct", 1 - lr[year == last, births] / lr[year == BASE_YEAR, births], "percent", 0L, "f01_long_run"),
    # The last year at replacement level is also the baseline for every yearly comparison.
    tok("replacement", REPLACEMENT, "children", 1L, "definition: replacement level (docs/METHODOLOGY.md, 4.1)"),
    tok("replacement_last_year", lr[tfr >= REPLACEMENT, max(year)], "year", source = "f01_long_run (INE 1407)"),
    tok("below_replacement_since", lr[tfr >= REPLACEMENT, max(year)] + 1L, "year", source = "f01_long_run (INE 1407)"),
    tok("boys_per_100_girls", boys_per_100, "number", 0L, "boys_per_100 (INE, birth microdata)"),
    tok("mothers_ccf_1940", mothers(1940L), "children", 2L, "family_sizes (census 1991)"),
    tok("mothers_ccf_1980", mothers(BASE_BORN), "children", 2L, "family_sizes (2025 survey, calibrated)", "modelled"),
    tok("share_40plus_latest", f03_tails[year == last, over40], "percent", 1L, "f03_tails"),
    tok("share_40plus_1980", f03_tails[year == 1980L, over40], "percent", 1L, "f03_tails"),
    tok("share_under20_latest", f03_tails[year == last, under20], "percent", 1L, "f03_tails"),
    tok("median_age_first_1980", pct[year == 1980L & order == 1L, p50], "years", 1L, "f03_percentiles"),
    tok("median_age_first_latest", pct[year == last & order == 1L, p50], "years", 1L, "f03_percentiles"),
    # How much postponement lowered children per woman (adjusted minus observed).
    tok("later_2015_2019_low", band[year %in% 2015:2019, min(-later_high)], "children", 2L, "f04_timing", "modelled"),
    tok("later_2015_2019_high", band[year %in% 2015:2019, max(-later_low)], "children", 2L, "f04_timing", "modelled"),
    tok("childless_1940", lvl(1940L, "none"), "percent", 1L, "family_sizes (census 1991)"),
    tok("childless_1966", lvl(1966L, "none"), "percent", 1L, "family_sizes (census 2011)"),
    tok("childless_1967_1973_low", fs[birth_year %in% 1967:1973, min(none)], "percent", 0L, "family_sizes (2018 and 2025 surveys, calibrated)", "modelled"),
    tok("childless_1967_1973_high", fs[birth_year %in% 1967:1973, max(none)], "percent", 0L, "family_sizes (2018 and 2025 surveys, calibrated)", "modelled"),
    tok("three_plus_1940", lvl(1940L, "three_plus"), "percent", 0L, "family_sizes (census 1991)"),
    tok("three_plus_1980", lvl(BASE_BORN, "three_plus"), "percent", 0L, "family_sizes (2025 survey, calibrated)", "modelled"),
    tok("three_plus_1973", lvl(1973L, "three_plus"), "percent", 0L, "family_sizes (2018 and 2025 surveys, calibrated)", "modelled"),
    tok("ccf_1940", lvl(1940L, "ccf"), "children", 2L, "family_sizes (census 1991)"),
    tok("ccf_1980", lvl(BASE_BORN, "ccf"), "children", 2L, "family_sizes (2025 survey, calibrated)", "modelled"),
    tok("ccf_drop_1940_1980", -nf$change, "children", 2L, "none_fewer_pairs", "modelled"),
    tok("none_share_1940_1980", nf$none / nf$change, "percent", 0L, "none_fewer_pairs", "modelled"),
    tok("fewer_share_1940_1980", nf$fewer / nf$change, "percent", 0L, "none_fewer_pairs", "modelled"),
    tok("high_edu_1941_1945", ep[group == "1941-1945" & edu3 == "high", share], "percent", 0L, "f08_pooled (census 1991)"),
    tok("high_edu_1974_1980", ep[group == "1974-1980" & edu3 == "high", share], "percent", 0L, "f08_pooled (2018 and 2025 surveys, calibrated)", "modelled"),
    tok("childless_rise_edu_mix", ed[measure == "none", mix], "percent", 0L, "f08_split", "modelled"),
    tok("childless_rise_total", ed[measure == "none", value_to - value_from], "percent", 0L, "f08_split", "modelled"),
    tok("born_abroad_share_2007", sh[year == 2007L, born_abroad], "percent", 1L, "f09_shares"),
    tok("born_abroad_share_latest", sh[year == last, born_abroad], "percent", 1L, "f09_shares"),
    tok("tfr_spain_born_latest", ct[year == last, tfr_spain_born], "children", 2L, "f09_contribution"),
    tok("tfr_born_abroad_latest", ct[year == last, tfr_born_abroad], "children", 2L, "f09_contribution"),
    tok("abroad_contribution_latest", ct[year == last, contribution], "children", 2L, "f09_contribution"),
    tok("tfr_born_abroad_2007", ct[year == 2007L, tfr_born_abroad], "children", 2L, "f09_contribution"),
    tok("desired_1999", des[survey == 1999L, mean_desired], "children", 2L, "f10_desired"),
    tok("desired_2025", des[survey == 2025L, mean_desired], "children", 2L, "f10_desired"),
    tok("gap40_1999", g99$gap, "children", 2L, "f10_gap40 (1999 survey, matched to census 2011)", "modelled"),
    # Spain-born women aged 40-49, as in the figure.
    tok("wanted40_1999", g99$mean_desired, "children", 2L, "f10_gap40 (1999 survey, matched to census 2011)", "modelled"),
    tok("have40_1999", g99$mean_children, "children", 2L, "f10_gap40 (1999 survey, matched to census 2011)", "modelled"),
    tok("wanted40_latest", g25$mean_desired, "children", 2L, "f10_gap40 (calibrated)", "modelled"),
    tok("have40_latest", g25$mean_children, "children", 2L, "f10_gap40 (calibrated)", "modelled"),
    tok("gap40_2018", g18$gap, "children", 2L, "f10_gap40 (calibrated)", "modelled"),
    tok("fewer_than_wanted_40_2018", g18$fewer, "percent", 0L, "f10_gap40 (calibrated)", "modelled"),
    tok("regions_tfr_max", f12_regions[year == last & ccaa_code %in% 1:17, max(tfr)], "children", 2L, "f12_regions (INE 1441)"),
    tok("regions_tfr_min", f12_regions[year == last & ccaa_code %in% 1:17, min(tfr)], "children", 2L, "f12_regions (INE 1441)"),
    # Added for the outline (Phase 3a).
    tok("peer_kr_2024", pr[code == "KR", tfr], "children", 2L, "f01_peers (HFD)"),
    tok("peer_jp_2024", pr[code == "JP", tfr], "children", 2L, "f01_peers (HFD)"),
    tok("peer_it_2024", pr[code == "IT", tfr], "children", 2L, "f01_peers (Eurostat)"),
    tok("median_age_first_rise", pct[year == last & order == 1L, p50] - pct[year == 1980L & order == 1L, p50],
        "years", 1L, "f03_percentiles"),
    tok("adjusted_min_2022_latest", band[year >= 2022L, min(adj_low)], "children", 2L, "f04_timing", "modelled"),
    tok("adjusted_max_2022_latest", band[year >= 2022L, max(adj_high)], "children", 2L, "f04_timing", "modelled"),
    # The year in which having children later took most away from children per woman.
    tok("later_max_year", band[which.min(later_low), year], "year", source = "f04_timing", status = "modelled"),
    tok("later_max", band[, max(-later_low)], "children", 2L, "f04_timing", "modelled"),
    tok("childless_1980", lvl(BASE_BORN, "none"), "percent", 0L, "family_sizes (2025 survey, calibrated)", "modelled"),
    # The pages drawn for a hundred women (42.45 rounds to 42, but the four sizes only reach 100 with 43).
    tok("two_1980", to_100(unlist(fs[birth_year == BASE_BORN, .(none, one, two, three_plus)]))[[3L]] / 100, "percent", 0L, "family_sizes (2025 survey, calibrated), as drawn in f05", "modelled"),
    # The oldest and the youngest birth years followed to 35.
    tok("born_35_first", at35[1, birth_year], "year", source = "f07_childless", status = "modelled"),
    tok("born_35_last", at35[.N, birth_year], "year", source = "f07_childless", status = "modelled"),
    tok("childless_35_first", at35[1, childless], "percent", 0L, "f07_childless (register, adjusted to the 2011 census)", "modelled"),
    tok("childless_35_last", at35[.N, childless], "percent", 0L, "f07_childless (register, adjusted to the 2011 census)", "modelled"),
    tok("childless_35_1980", born(1980L, 35L), "percent", 0L, "f07_childless (register, adjusted to the 2011 census)", "modelled"),
    tok("childless_45_1980", born(1980L, 45L), "percent", 0L, "f07_childless (register, adjusted to the 2011 census)", "modelled"),
    tok("childless_low_edu_1941_1945", edu("1941-1945", "low", "none"), "percent", 0L, "f08_pooled (census 1991)"),
    tok("childless_low_edu_1974_1980", edu("1974-1980", "low", "none"), "percent", 0L, "f08_pooled (2018 and 2025 surveys, calibrated)", "modelled"),
    tok("childless_high_edu_1941_1945", edu("1941-1945", "high", "none"), "percent", 0L, "f08_pooled (census 1991)"),
    tok("childless_high_edu_1974_1980", edu("1974-1980", "high", "none"), "percent", 0L, "f08_pooled (2018 and 2025 surveys, calibrated)", "modelled"),
    tok("edu_ccf_gap_1941_1945", edu("1941-1945", "low", "ccf") - edu("1941-1945", "high", "ccf"), "children", 2L, "f08_pooled (census 1991)"),
    tok("edu_ccf_gap_1974_1980", edu("1974-1980", "low", "ccf") - edu("1974-1980", "high", "ccf"), "children", 2L, "f08_pooled (2018 and 2025 surveys, calibrated)", "modelled"),
    tok("edu_scenario_childless", f08_scenario$none_scenario, "percent", 0L, "f08_scenario", "modelled"),
    tok("edu_scenario_childless_actual", f08_scenario$none_actual, "percent", 0L, "f08_scenario", "modelled"),
    tok("regions_below_1", reg[tfr < 1, .N], "number", 0L, "f12_regions (INE 1441)"),
    tok("regions_abroad_share_max", reg[, max(born_abroad_share)], "percent", 0L, "f12_regions"),
    tok("regions_abroad_share_min", reg[ccaa_code %in% 1:17, min(born_abroad_share)], "percent", 0L, "f12_regions"),
    tok("desired_2018", des[survey == 2018L, mean_desired], "children", 2L, "f10_desired"),
    tok("gap40_latest", g25$gap, "children", 2L, "f10_gap40 (calibrated)", "modelled"),
    tok("reason_worklife_latest", rs[survey == 2025L & category == "Work-life", share], "percent", 0L, "f10_reasons"),
    tok("reason_health_latest", rs[survey == 2025L & category == "Health and age", share], "percent", 0L, "f10_reasons"),
    tok("reason_money_latest", rs[survey == 2025L & category == "Money", share], "percent", 0L, "f10_reasons"),
    tok("top_age_latest", top$age, "number", 0L, "f03_asfr"),
    tok("top_age_rate_latest", 1000 * top$asfr, "number", 0L, "f03_asfr"),
    tok("top_age_children_latest", top$asfr, "children", 2L, "f03_asfr")
  )
}

write_tokens <- function(tokens, path = "exports/web/v1/meta/tokens.json") {
  dir.create(dirname(path), recursive = TRUE, showWarnings = FALSE)
  out <- lapply(split(tokens, tokens$id), function(r) list(value = r$value, unit = r$unit, es = r$es, en = r$en,
                                                         source = r$source, status = r$status,
                                                         provisional = r$provisional))
  out <- out[order(names(out))]
  writeLines(jsonlite::toJSON(out, auto_unbox = TRUE, pretty = TRUE, digits = NA), path, useBytes = TRUE)
  path
}
