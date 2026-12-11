test_that("whole women add up to 100 and stay close to the shares", {
  p <- c(0.1161, 0.1049, 0.2899, 0.4891)
  expect_equal(sum(to_100(p)), 100L)
  expect_true(all(abs(to_100(p) - 100 * p) < 1))
  expect_equal(to_100(c(1, 1, 1) / 3), c(34L, 33L, 33L))
})

test_that("one birth without an age does not blank the year's tail shares", {
  b <- data.table::data.table(year = 1979L, age = c(18L, 30L, 41L, NA), births = c(10L, 80L, 10L, 1L))
  s <- age_tail_shares(b)
  expect_equal(s$under20, 0.1); expect_equal(s$over40, 0.1)
})

test_that("an unknown source is an error, not an empty credit", {
  root <- file.path("..", "..")
  expect_error(provenance("no/such_file", file.path(root, "data/sources.lock.json"), file.path(root, "config/sources.yml")), "Not in the sources lock")
})

test_that("the peers' year is the latest one every country has, and Spain is in it", {
  lr <- data.table::data.table(year = 2022:2025, tfr = c(1.16, 1.12, 1.10, 1.11), births = 4:1, source = "INE", quality = c("lower", rep("standard", 3)))
  p <- data.table::data.table(code = c("IT", "IT", "KR", "EU27_2020"), year = c(2023L, 2024L, 2024L, 2021L), tfr = c(1.21, 1.18, 0.75, 1.5), source = "x")
  cv <- data.table::data.table(year = c(2020L, 2021L), month = c(12L, 1L), births = c(85, 85), expected = c(100, 100))
  f <- figure_f01(lr, p, cv, list())
  expect_equal(f$peers$year, 2024L); expect_equal(f$peers$code, c("IT", "ES", "KR")); expect_equal(f$covid_dip_pct, -15)
})

test_that("a birth year's ages must be consecutive", {
  d <- data.table::data.table(birth_year = 1970L, age = c(20L, 22L), women = 400L, childless = c(.9, .8), status = "modelled")
  expect_error(figure_f07(d, list()))
})

test_that("the education scenario changes the mix and nothing else", {
  p <- data.table::CJ(group = c("1941-1945", "1967-1973"), edu3 = c("low", "medium", "high"))
  p[, `:=`(version = ifelse(group == "1941-1945", "census", "calibrated"), women = 100L)]
  p[, share := rep(c(high = .1, low = .8, medium = .1), 2)[seq_len(.N)]]
  p[group == "1967-1973", share := c(.5, .3, .2)]
  p[, none := ifelse(edu3 == "high", .3, .1)][, ccf := ifelse(edu3 == "high", 1, 2)]
  s <- data.table::data.table(from = "1941-1945", to = "1967-1973", measure = c("none", "ccf"), mix = c(.08, -.4), within = 0)
  f <- figure_f08(p, s, list())
  expect_equal(f$kind, c("observed", "modelled"))
  expect_equal(f$none$all, c(12, 20)); expect_equal(f$none$scenario, c(12, 12)); expect_equal(f$ccf$scenario, c(1.9, 1.9))
})

test_that("a country without an ISO code is an error, not a blank name", {
  k <- data.table::data.table(win = c(2010L, 2025L), category = "Atlantis", tfr = 1, births = 2000L, shown = TRUE)
  co <- data.table::data.table(year = 2023:2025, tfr_all = 1, tfr_spain_born = 1, contribution = 0)
  r <- data.table::CJ(region = unname(F09_REGIONS), year = 2023:2025)[, tfr := 1]
  s <- data.table::data.table(year = 2023:2025, foreign_nat = .2, born_abroad = .3)
  expect_error(figure_f09(s, co, r, k, list()), "No ISO code for: Atlantis")
})

test_that("years before 2007 have no share of mothers born abroad, and it stays missing", {
  x <- data.table::CJ(ccaa_code = 0:1, year = 2006:2007)[, `:=`(tfr = 1.2, mab = 31, born_abroad_share = ifelse(year < 2007, NA, .2))]
  f <- figure_f12(x, list())
  expect_equal(f$abroad[[1]], c(NA, 20))
})

test_that("children so far at an exact age is halfway between the two year-ends around it, and stops at the last one", {
  cum <- data.table::CJ(cohort = 2000:2001, age = 15:25)[cohort + age <= 2025L]
  cum[, cum_spain_born := (age - 15) / 10]
  b <- figure_born(cum, sources = list(), years = 2000:2001, ages = 20:25)
  expect_equal(as.numeric(b$children[[1]]), c(.45, .55, .65, .75, .85, .95))
  expect_length(b$children[[2]], 5L)
})
