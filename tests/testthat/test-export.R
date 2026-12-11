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
