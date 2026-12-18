library(targets)

tar_option_set(
  packages = "data.table",
  memory = "transient",
  garbage_collection = TRUE
)
tar_source("R")


list(
  # Sources ---------------------------------------------------------------
  tar_target(mnp_years, 1975:2025),
  tar_target(mnp_zip, raw_path(sprintf("mnp/nacim_%d.zip", mnp_years)),
             pattern = map(mnp_years), format = "file"),
  tar_target(ine_56934_file, raw_path("ine/t56934.csv"), format = "file"),
  tar_target(ine_1407_file, raw_path("ine/t1407.csv"), format = "file"),
  tar_target(ine_1579_file, raw_path("ine/t1579.csv"), format = "file"),
  tar_target(ine_58930_file, raw_path("ine/t58930.csv"), format = "file"),
  tar_target(ine_1410_file, raw_path("ine/t1410.csv"), format = "file"),
  tar_target(ine_1441_file, raw_path("ine/t1441.csv"), format = "file"),
  tar_target(ine_1580_file, raw_path("ine/t1580.csv"), format = "file"),
  tar_target(ine_56937_file, raw_path("ine/t56937.csv"), format = "file"),
  tar_target(ine_56938_file, raw_path("ine/t56938.csv"), format = "file"),
  tar_target(hfd_zip, raw_path("hfd/HFD.zip"), format = "file"),
  tar_target(stff_file, raw_path("hfd/ESPstffout.csv"), format = "file"),
  tar_target(eurostat_file, raw_path("eurostat/demo_find.csv"), format = "file"),
  tar_target(cen91_zip, raw_path("census/cen91_per_2.zip"), format = "file"),
  tar_target(cen11_zip, raw_path("census/cen11_personas_nacional.zip"), format = "file"),
  tar_target(ef85_zip, raw_path("ef/datos_fecun_85.zip"), format = "file"),
  tar_target(ef99_zip, raw_path("ef/datos_fecun_99.zip"), format = "file"),
  tar_target(ef18_zip, raw_path("ef/Mujeres_Individual.zip"), format = "file"),
  tar_target(ef18_tab_file, raw_path("ef2018/tpx30239.csv"), format = "file"),
  tar_target(ef25_zip, raw_path("ef2025/Mujeres_Individual.zip"), format = "file"),
  tar_target(ef25_annex_file, raw_path("ef2025/EF2025_anexo_tablas.xlsx"), format = "file"),

  # Birth register --------------------------------------------------------
  tar_target(mnp, mnp_year(mnp_zip, mnp_years),
             pattern = map(mnp_zip, mnp_years), iteration = "list"),
  tar_target(births_age_order, births_by_age_order(mnp), pattern = map(mnp)),
  tar_target(births_conception, births_by_conception(mnp), pattern = map(mnp)),
  tar_target(births_cohort, births_by_cohort(mnp), pattern = map(mnp)),
  tar_target(births_age_months, age_months_by_order(mnp), pattern = map(mnp)),
  tar_target(births_origin, births_by_origin(mnp), pattern = map(mnp)),
  tar_target(births_country_age, births_by_country_age(mnp), pattern = map(mnp)),
  tar_target(births_prov_origin, births_origin_prov(mnp), pattern = map(mnp)),
  tar_target(births_totals, mnp[, .(births = .N, abroad_res = sum(res_abroad),
                                     nonmarital_res = sum(married %in% FALSE & !res_abroad),
                                     born_spain = sum(born_abroad %in% FALSE),
                                     born_abroad = sum(born_abroad %in% TRUE),
                                     nonmarital = sum(married %in% FALSE),
                                     married_na = sum(is.na(married)),
                                     order_na = sum(is.na(order)), age_na = sum(is.na(age))),
                                  by = year],
             pattern = map(mnp)),

  # Censuses ---------------------------------------------------------------
  tar_target(cen91_women, census1991_women(cen91_zip)),
  tar_target(cen11_women, census2011_women(cen11_zip)),

  # Fertility surveys -----------------------------------------------------
  tar_target(ef85_women, ef1985_women(ef85_zip)),
  tar_target(ef99_women, ef1999_women(ef99_zip)),
  tar_target(ef18_women, ef2018_women(ef18_zip)),
  tar_target(ef18_ine_kids, ine_ef2018_kids(ef18_tab_file)),
  tar_target(ef25_women, ef2025_women(ef25_zip)),
  tar_target(ef25_ine_kids, ine_ef2025_kids(ef25_annex_file)),
  tar_target(cohort_sources, cohort_source_check(
    list(census_1991 = cen91_women, census_2011 = cen11_women, survey_1985 = ef85_women,
         survey_1999 = ef99_women, survey_2018 = ef18_women, survey_2025 = ef25_women), hfd_zip)),

  # Population -------------------------------------------------------------
  tar_target(women_stocks, ecp_women(ine_56934_file)),
  tar_target(women_jan, mean_women(women_stocks, "jan")),
  tar_target(women_jul, mean_women(women_stocks, "jul")),
  tar_target(women_birthplace_jan, ecp_women_birthplace(ine_56938_file)),
  tar_target(women_birthplace, mean_jan(women_birthplace_jan, c("birthplace", "age"))),
  tar_target(women_spanish_jan, ecp_women_spanish(ine_56938_file)),
  tar_target(women_country, mean_jan(women_country_jan, c("country", "age5"))),

  # Period indicators ------------------------------------------------------
  tar_target(asfr, asfr_table(births_age_order, women_jan)),
  tar_target(period, period_indicators(asfr)),
  tar_target(tempo, data.table::rbindlist(list(bongaarts_feeney(period, "yearly"),
                                               bongaarts_feeney(period, "smoothed")))),

  # Cohort fertility from the register ------------------------------------
  tar_target(cohort_rate, cohort_rates(births_cohort, women_stocks[month == 1L, .(year, age, pop)],
                                       women_birthplace_jan[birthplace == "España", .(year, age, pop)],
                                       women_spanish_jan)),
  tar_target(cohort_cum, cohort_cumulative(cohort_rate)),
  tar_target(cohort_ccf, register_ccf(cohort_cum, hfd_zip)),

  # F01-F04: trend, births split, ages, timing ----------------------------
  tar_target(f01_long_run, long_run_series(hfd_period, ine_tfr, births_totals)),
  tar_target(f01_peers, peer_tfr(eurostat_file, hfd_zip)),
  tar_target(f01_covid, covid_births(stff_file)),
  tar_target(f02_inputs, births_inputs(asfr)),
  tar_target(f02_split, births_split(f02_inputs, lapply(1975:2024, function(y) c(y, 2025L)))),
  tar_target(f02_over40, share_40plus(f02_inputs)),
  tar_target(boys_per_100, boys_per_100_girls(mnp_zip[length(mnp_zip)])),
  tar_target(f03_asfr, asfr_all(asfr)),
  tar_target(f03_percentiles, age_percentiles(births_age_months)),
  tar_target(f03_tails, age_tail_shares(births_age_order)),
  tar_target(f03_mab_bands, mab_by_band(asfr, list(c(1980L, 2025L), c(2008L, 2025L)))),
  tar_target(f04_timing, timing_series(tempo, period, hfd_zip)),

  # F07: still childless by age -------------------------------------------
  tar_target(ef18_kids_file, raw_path("ef/Mujeres_Tabla_Hijos.zip"), format = "file"),
  tar_target(ef18_kids, ef2018_children(ef18_kids_file)),
  tar_target(target_2018_all, register_target_2018(cohort_cum, 1962:2000)),
  tar_target(ef18_histories, ef2018_histories(ef18_women, ef18_kids, target_2018_all)),
  tar_target(f07_by_age, childless_by_age(ef18_histories)),
  tar_target(ef25_kids_file, raw_path("ef2025/Mujeres_Tabla_Hijos.zip"), format = "file"),
  tar_target(ef25_kids, ef2018_children(ef25_kids_file)),
  tar_target(target_2025_all, register_target_2025(cohort_cum, 1970:2007)),
  tar_target(ef25_histories, ef2018_histories(ef25_women, ef25_kids, target_2025_all)),
  tar_target(f07_by_age_25, childless_by_age(ef25_histories)),
  tar_target(f07_census, rbind(census_childless(cen91_women, 1991L), census_childless(cen11_women, 2011L))),
  tar_target(f07_first_births, register_first_births(births_cohort, cohort_rate)),
  tar_target(f07_factors, register_factors(f07_first_births, f07_census[census == 2011L])),
  tar_target(f07_childless, f07_series(f07_first_births, f07_factors)),
  tar_target(f07_check, check_childless(f07_childless, family_sizes, f07_by_age, f07_by_age_25)),
  tar_target(check_interview, childless_at_interview(ef25_histories, f07_childless)),
  tar_target(f07_2018_2025, childless_2018_2025(ef18_women, ef25_women)),
  tar_target(check_histories, histories_backtest(ef18_histories, census_childless(cen11_women, 2011L))),

  # F08: education ----------------------------------------------------------
  tar_target(f08_by_cohort, education_by_cohort(cen91_women, cen11_women, survey_women)),
  tar_target(f08_pooled, education_pooled(cen91_women, cen11_women, survey_women)),
  tar_target(f08_split, rbind(
    education_mix_split(f08_pooled, list(c("1936-1940", "1961-1966"), c("1941-1945", "1967-1973"), c("1951-1955", "1967-1973"), c("1941-1945", "1974-1980")), "ccf"),
    education_mix_split(f08_pooled, list(c("1936-1940", "1961-1966"), c("1941-1945", "1967-1973"), c("1951-1955", "1967-1973"), c("1941-1945", "1974-1980")), "none"))),
  tar_target(f08_scenario, education_mix_scenario(f08_pooled)),

  # F09: women born abroad -------------------------------------------------
  tar_target(mnp_layout_file, raw_path("mnp/layout_2016.xlsx"), format = "file"),
  tar_target(women_country_jan, ecp_women_country(ine_56937_file)),
  tar_target(country_codes, country_map(mnp_layout_file, unique(women_country_jan$country))),
  tar_target(f09_shares, origin_shares(births_origin)),
  tar_target(f09_region_tfr, region_tfr(births_country_age, country_codes, women_birthplace_jan)),
  tar_target(f09_country_tfr, country_tfr(births_country_age, country_codes,
                                          mean_jan(women_country_jan, c("country", "age5")))),
  tar_target(f09_contribution, abroad_contribution(f09_region_tfr)),
  tar_target(f09_mix, abroad_mix_split(births_country_age, country_codes,
                                       mean_jan(women_country_jan, c("country", "age5")))),

  # F10: wanted vs had ------------------------------------------------------
  tar_target(target_1999, register_target_1999(hfd_zip)),
  tar_target(ef99_cal, match_family_sizes(ef99_women, family_sizes[role == "level" & source == "census_2011"])),
  tar_target(check_1999, children_1999(ef99_cal, target_1999)),
  tar_target(ef18_cal, calibrate_by_year(ef18_women, target_2018_all)),
  tar_target(ef25_cal, calibrate_by_year(ef25_women, target_2025_all)),
  tar_target(f10_desired, desired_trend(ef85_women, ef99_women, ef18_women, ef25_women)),
  tar_target(f10_gap40, gap_40(ef99_cal, ef18_cal, ef25_cal)),
  tar_target(f10_outlook, outlook_under40(rbind(ef18_women, ef25_women, fill = TRUE))),
  tar_target(f10_reasons, gap_reasons(ef18_women, ef25_women)),

  # F11: cheque-bebé. Analysis only: taken off the site on 11 December 2026 --------------------------------------------------------
  tar_target(f11_conceptions, monthly_conceptions(births_conception)),
  tar_target(f11_models, cheque_models(f11_conceptions)),
  tar_target(f11_fitted, cheque_fitted(f11_conceptions)),
  tar_target(f11_verdict, cheque_verdict(f11_models)),
  tar_target(f11_benchmarks, CHEQUE_BENCHMARKS),

  # F12: regions -------------------------------------------------------------
  tar_target(f12_ine, ine_regional(ine_1441_file, ine_1580_file)),
  tar_target(f12_regions, regions_table(f12_ine, regional_abroad_share(births_prov_origin))),

  # None and Fewer (F05, F06) ---------------------------------------------
  # Every birth year here had turned 45 by its interview year, so one target (births up to 45) serves both surveys.
  tar_target(target_completed, register_target(cohort_cum, cohort_ccf, 2025L, 1962:1980)),
  tar_target(survey_women, survey_level_women(ef18_women, ef25_women, target_completed)),
  tar_target(family_sizes, family_sizes_by_cohort(cen91_women, cen11_women, ef18_women, ef25_women, survey_women, target_completed)),
  tar_target(none_fewer_pairs, none_fewer(family_sizes, list(
    c(1935L, 1950L), c(1950L, 1966L), c(1966L, 1973L), c(1935L, 1966L), c(1940L, 1970L), c(1940L, 1973L), c(1940L, 1980L)))),

  # Token table ----------------------------------------------------------------
  tar_target(tokens, build_tokens(f01_long_run, period, f02_split, f03_tails, f03_percentiles, f04_timing,
                                  family_sizes, none_fewer_pairs, f08_pooled, f08_split, f09_shares,
                                  f09_contribution, f09_mix, f10_desired, f10_gap40, f12_regions, f03_asfr,
                                  f01_peers, f07_childless, f10_reasons, f08_scenario, boys_per_100)),
  tar_target(tokens_json, write_tokens(tokens), format = "file"),

  # Web exports ----------------------------------------------------------------
  tar_target(lock_file, "data/sources.lock.json", format = "file"),
  tar_target(sources_file, "config/sources.yml", format = "file"),
  tar_target(fig_f03, write_figure(figure_f03(asfr, births_age_months, f03_tails,
    provenance(c("^mnp/nacim_", "^ine/t56934"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f05, write_figure(figure_f05(family_sizes,
    provenance(c("cen91_per_2", "cen11_personas_nacional", "^ef/Mujeres_Individual", "^ef2025/Mujeres_Individual", "^mnp/nacim_", "^ine/t56934"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f01, write_figure(figure_f01(f01_long_run, f01_peers, f01_covid,
    provenance(c("^ine/t1407", "^mnp/nacim_", "^hfd/HFD", "^hfd/ESPstffout", "^eurostat/demo_find"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f02, write_figure(figure_f02(f02_split, f02_over40,
    provenance(c("^mnp/nacim_", "^ine/t56934"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f04, write_figure(figure_f04(f04_timing,
    provenance(c("^mnp/nacim_", "^ine/t56934", "^hfd/HFD"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f06, write_figure(figure_f06(family_sizes,
    provenance(c("cen91_per_2", "cen11_personas_nacional", "^ef/Mujeres_Individual", "^ef2025/Mujeres_Individual", "^mnp/nacim_", "^ine/t56934"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f07, write_figure(figure_f07(f07_childless,
    provenance(c("cen11_personas_nacional", "^mnp/nacim_", "^ine/t56934", "^ine/t56938"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f08, write_figure(figure_f08(f08_pooled, f08_split,
    provenance(c("cen91_per_2", "cen11_personas_nacional", "^ef/Mujeres_Individual", "^ef2025/Mujeres_Individual", "^mnp/nacim_", "^ine/t56934"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f09, write_figure(figure_f09(f09_shares, f09_contribution, f09_region_tfr, f09_country_tfr,
    provenance(c("^mnp/nacim_", "^ine/t56937", "^ine/t56938"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f12, write_figure(figure_f12(f12_regions,
    provenance(c("^ine/t1441", "^ine/t1580", "^mnp/nacim_"), lock_file, sources_file))), format = "file"),
  tar_target(fig_f10, write_figure(figure_f10(f10_gap40, f10_reasons,
    provenance(c("datos_fecun_99", "cen11_personas_nacional", "^ef/Mujeres_Individual", "^ef2025/Mujeres_Individual", "^mnp/nacim_", "^ine/t56934"), lock_file, sources_file))), format = "file"),
  tar_target(fig_born, write_figure(figure_born(cohort_cum,
    provenance(c("^mnp/nacim_", "^ine/t56934", "^ine/t56938"), lock_file, sources_file))), format = "file"),
  tar_target(methods_json, write_methods(methods_page(gates, check_calibration, f07_check, f07_factors, family_sizes,
    c(fig_f01, fig_f02, fig_f03, fig_f04, fig_f05, fig_f06, fig_f07, fig_f08, fig_f09, fig_f10, fig_f12, fig_born))), format = "file"),
  tar_target(web_manifest, write_manifest(c(tokens_json, methods_json, fig_f01, fig_f02, fig_f03, fig_f04, fig_f05, fig_f06, fig_f07, fig_f08, fig_f09, fig_f10, fig_f12, fig_born)), format = "file"),

  # Official and external series ------------------------------------------
  tar_target(ine_tfr, ine_indicator(ine_1407_file)),
  tar_target(ine_mab, ine_indicator(ine_1579_file)),
  tar_target(ine_births_cob, read_ine_csv(ine_58930_file)),
  tar_target(ine_nonmarital, read_ine_csv(ine_1410_file)),
  tar_target(hfd_period, hfd_spain_period(hfd_zip)),

  # Validation -------------------------------------------------------------
  tar_target(check_period, validate_period(period, ine_tfr, ine_mab)),
  tar_target(check_births, validate_births(births_totals, ine_births_cob, ine_nonmarital)),
  tar_target(cmp_hfd, compare_hfd(period, births_totals, hfd_period)),
  tar_target(check_surveys, validate_ef2018(ef18_women, ef18_ine_kids)),
  tar_target(check_surveys_25, validate_ef2025(ef25_women, ef25_ine_kids)),
  tar_target(check_cohort, validate_cohort(cohort_ccf)),
  tar_target(check_calibration, calibration_backtest(family_sizes)),
  tar_target(gates, assert_gates(check_period, check_births, check_surveys, check_surveys_25, check_cohort,
                                 check_calibration[is.na(year), !"unadjusted"])),
  tar_target(cohort_sources_csv, write_csv_target(cohort_sources, "validation/cohort_sources.csv"), format = "file"),
  tar_target(validation_summary_csv, write_csv_target(gates, "validation/summary.csv"), format = "file"),
  tar_target(validation_period_csv, write_csv_target(check_period, "validation/period.csv"), format = "file"),
  tar_target(validation_births_csv, write_csv_target(check_births, "validation/births.csv"), format = "file"),
  tar_target(validation_cohort_csv, write_csv_target(cohort_ccf, "validation/cohort_fertility.csv"), format = "file"),
  tar_target(validation_calibration_csv, write_csv_target(check_calibration, "validation/calibration_backtest.csv"), format = "file"),
  tar_target(validation_histories_csv, write_csv_target(check_histories, "validation/histories_backtest.csv"), format = "file"),
  tar_target(validation_childless_csv, write_csv_target(f07_check, "validation/childless_register.csv"), format = "file"),
  tar_target(validation_interview_csv, write_csv_target(check_interview, "validation/childless_at_interview.csv"), format = "file"),
  tar_target(validation_hfd_csv, write_csv_target(cmp_hfd, "validation/hfd_comparison.csv"), format = "file")
)
