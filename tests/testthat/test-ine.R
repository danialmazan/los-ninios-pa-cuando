test_that("INE numbers parse with decimal comma and dot thousands", {
  expect_equal(parse_ine_number(c("49.618.622", "1,11", "32,72", "", "..")), c(49618622, 1.11, 32.72, NA, NA))
})

test_that("INE ages and dates parse", {
  expect_equal(ine_age(c("15 y menos años", "1 año", "100 y más años", "Todas las edades")), c(15L, 1L, 100L, NA))
  d <- ine_period_date(c("1 de enero de 2026", "1 de julio de 1975"))
  expect_equal(d$year, c(2026, 1975))
  expect_equal(d$month, c(1, 7))
})
