# F10: wanted vs had (METHODOLOGY §7).
#
# Desired number of children (1999, 2018, 2025 as one series; 1985 as a
# separate marker), the Gap at 40+ (desired minus children born), the outlook
# under 40 (desired minus children so far plus children intended) and the
# reasons women give. Children counts in the 1999 and 2018 surveys are
# calibrated to the register for Spain-born women (ADR 0002, amended), because
# the 1999 survey overstates and the 2018 survey understates them.

AGE_18_49 <- 18:49

# Mean desired number and its distribution, women 18-49.
desired_summary <- function(desired, w) {
  ok <- !is.na(desired)
  d <- desired[ok]; w <- w[ok]
  data.table::data.table(women = length(d), mean_desired = sum(w * d) / sum(w),
                         none = sum(w * (d == 0L)) / sum(w), one = sum(w * (d == 1L)) / sum(w),
                         two = sum(w * (d == 2L)) / sum(w), three_plus = sum(w * (d >= 3L)) / sum(w))
}

desired_trend <- function(ef85, ef99, ef18, ef25) {
  one <- function(w, var, year, comparable) {
    d <- w[age %in% AGE_18_49]
    desired_summary(d[[var]], d$weight)[, `:=`(survey = year, comparable = comparable)]
  }
  rbind(one(ef85, "desired_now", 1985L, FALSE), one(ef99, "desired", 1999L, TRUE),
        one(ef18, "desired", 2018L, TRUE), one(ef25, "desired", 2025L, TRUE))[]
}

# Register target for the 1999 survey (women born 1950-1959, aged 40-49):
# HFD cohort fertility cumulated to mid-1999. Spain-born and all women differ
# little for these birth years.
register_target_1999 <- function(hfd_zip, years = 1940:1959) {
  h <- read_hfd(hfd_zip, "ccfrVH.txt")[Code == "ESP" & Cohort %in% years,
                                         .(birth_year = Cohort, age = Age, ccfr = suppressWarnings(as.numeric(CCFR)))]
  h[age %in% (c(1998L, 1999L) - birth_year) | (age == 45L & 1998L - birth_year >= 45L),
    .(ccf = if (any(age == 45L & 1998L - birth_year >= 45L)) ccfr[age == 45L] else mean(ccfr)), by = birth_year]
}

# Tilted weights for Spain-born women of each birth year, others unchanged.
calibrate_by_year <- function(w, target) {
  w <- data.table::copy(w)[, weight_cal := NA_real_]
  for (y in intersect(unique(w$birth_year), target$birth_year)) {
    idx <- w$birth_year == y & w$born_abroad %in% FALSE & !is.na(w$children)
    tg <- target[birth_year == y, ccf]
    k <- w$children[idx]
    if (sum(idx) > 0 && tg > min(k) && tg < max(k)) w$weight_cal[idx] <- tilt_weights(k, w$weight[idx], tg)$weights
  }
  w[]
}

gap_summary <- function(d, wcol) {
  d <- d[!is.na(desired) & !is.na(children)]
  w <- d[[wcol]]
  data.table::data.table(women = nrow(d), mean_desired = sum(w * d$desired) / sum(w),
                         mean_children = sum(w * d$children) / sum(w),
                         fewer = sum(w * (d$children < d$desired)) / sum(w),
                         same = sum(w * (d$children == d$desired)) / sum(w),
                         more = sum(w * (d$children > d$desired)) / sum(w))[, gap := mean_desired - mean_children][]
}

# Gap at 40-49 by survey: all women unadjusted (Observed), and Spain-born
# women with unadjusted and calibrated weights (the calibrated one Modelled).
gap_40 <- function(ef99c, ef18c, ef25c) {
  one <- function(w, survey) {
    a <- w[age %in% 40:49]
    rbind(gap_summary(a, "weight")[, `:=`(women_group = "all", version = "survey")],
          gap_summary(a[born_abroad %in% FALSE], "weight")[, `:=`(women_group = "spain_born", version = "survey")],
          gap_summary(a[born_abroad %in% FALSE & !is.na(weight_cal)], "weight_cal")[, `:=`(women_group = "spain_born", version = "calibrated")])[, survey := survey]
  }
  rbind(one(ef99c, 1999L), one(ef18c, 2018L), one(ef25c, 2025L))[, status := data.table::fifelse(version == "calibrated", "modelled", "observed")][]
}

# Outlook under 40, by survey: desired minus (children so far + intended). Women
# who intend a child only after the next three years were not asked how many;
# they count as intending one.
outlook_under40 <- function(w) {
  d <- w[age %in% 18:39 & !is.na(desired) & !is.na(children)]
  d[, intended := data.table::fcase(intend_3y %in% TRUE, data.table::fifelse(is.na(n_intended), 1L, n_intended),
                                    intend_later %in% TRUE, 1L, default = 0L)]
  d[, expected := children + intended]
  d[, age_group := survey_age_group(age)]
  d[, .(women = .N, mean_desired = weighted.mean(desired, weight), mean_expected = weighted.mean(expected, weight),
        gap = weighted.mean(desired - expected, weight),
        fewer = weighted.mean(expected < desired, weight)), by = .(survey, age_group)][order(survey, age_group)]
}

# Reasons, mapped to the site's categories (METHODOLOGY §7). Job situation is
# counted under Work-life, as INE groups it in its 2025 tables.
REASONS_GAP_2018 <- c(`1` = "Still intends", `2` = "Partner", `3` = "Work-life", `4` = "Preference",
                      `5` = "Health and age", `6` = "Other", `7` = "Health and age", `8` = "Preference",
                      `9` = "Health and age", `10` = "Work-life", `11` = "Money", `12` = "Housing",
                      `13` = "Work-life", `14` = "Work-life", `15` = "Work-life", `16` = "Health and age",
                      `17` = "Preference", `18` = "Preference", `19` = "Partner", `20` = "Partner",
                      `21` = "Other", `22` = "Other", `23` = "Other", `24` = "Partner", `25` = "Other")
# The 2025 questionnaire numbers its reasons differently and drops seven of
# them; each one keeps the category its wording had in 2018.
REASONS_GAP_2025 <- c(`1` = "Still intends", `2` = "Partner", `3` = "Work-life", `4` = "Health and age",
                      `5` = "Health and age", `6` = "Preference", `7` = "Health and age", `8` = "Work-life",
                      `9` = "Money", `10` = "Housing", `11` = "Work-life", `12` = "Health and age",
                      `13` = "Partner", `14` = "Other", `15` = "Other", `16` = "Other", `17` = "Other",
                      `18` = "Partner", `19` = "Other")

# Main reason among women 40-49 who had fewer children than they wanted.
gap_reasons <- function(ef18, ef25) {
  one <- function(w, codes) {
    d <- w[age %in% 40:49 & !is.na(desired) & !is.na(children) & children < desired & !is.na(reason_gap)]
    d[, category := codes[as.character(reason_gap)]]
    stopifnot(!anyNA(d$category))
    d[, .(women = .N, w = sum(weight)), by = .(survey, category)][, share := w / sum(w), by = survey][, w := NULL]
  }
  rbind(one(ef18, REASONS_GAP_2018), one(ef25, REASONS_GAP_2025))[order(survey, -share)]
}
