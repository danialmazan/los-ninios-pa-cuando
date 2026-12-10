test_that("layout periods split at the INE design changes", {
  expect_equal(vapply(c(1975, 1979, 1980, 1995, 1996, 2006, 2007, 2025), mnp_period, ""),
               c("p7579", "p7579", "p8095", "p8095", "p9606", "p9606", "p07", "p07"))
})

test_that("ages fold into 15 and 49 as INE does", {
  expect_equal(fold_age(c(12L, 15L, 30L, 49L, 55L)), c(15L, 15L, 30L, 49L, 49L))
})

test_that("2007+ birthplace coding handles both INE conventions", {
  raw <- data.table(
    month = "01", year4 = "2010", multi = "1", weeks = "39", mb_month = "05", mb_year = "1980",
    nat_es = c("1", "0", "1", "0", "1"), nat_fx = c("0", "1", "0", "1", "0"),
    nat_code = c("108", "228", "108", "", "108"),
    birth_prov = c("28", "", "", "", ""), cob_code = c("", "228", "108", "", ""),
    res_prov = "28", res_abroad = "", edu = "", ecivm = "1", phecho = "", n_prev = "00",
    fb_prov = "", fcob_code = "", fedu = "", cob_size = c("3", "1", "1", "2", "3"),
    age = "30", fage = "32", alive = "1", clasif = "3", order = "01", n_total = "01",
    act = "", fact = ""
  )
  h <- mnp_harmonise(raw, 2010)
  expect_equal(h$born_abroad, c(FALSE, TRUE, FALSE, TRUE, NA))
  expect_equal(h$foreign, c(FALSE, TRUE, FALSE, TRUE, FALSE))
})

test_that("Bongaarts-Feeney returns the TFR when timing is constant", {
  p <- data.table(year = rep(2000:2004, 2), order = rep(1:2, each = 5), tfr = 0.6, mab = rep(c(27, 30), each = 5))
  bf <- bongaarts_feeney(p)
  expect_equal(bf[year == 2002, adj_tfr], 1.2)
  p[order == 1L, mab := 27 + 0.2 * (year - 2000)]
  expect_equal(bf <- bongaarts_feeney(p)[year == 2002, adj_tfr], 0.6 / 0.8 + 0.6)
})

test_that("conception month steps back by gestation", {
  cm <- conception_month(c(2008L, 2008L, 2008L), c(10L, 10L, 10L), c(39L, NA, 28L))
  expect_equal(cm %/% 12L, c(2008L, 2008L, 2008L))
  expect_equal(cm %% 12L + 1L, c(1L, 1L, 4L))
})

test_that("survey age groups and children categories follow INE's tables", {
  expect_equal(survey_age_group(c(18, 25, 49, 50, 55)),
               c("Menos de 25 años", "De 25 a 29 años", "De 45 a 49 años", "50 y más años", "50 y más años"))
  w <- data.table(age = c(30, 31, 32, 33), children = c(0L, 1L, 2L, 5L), weight = c(1, 1, 1, 1))
  k <- kids_distribution(w)
  expect_equal(k[kids == "3 y más hijos", pct], 25)
})
