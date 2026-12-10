test_that("tilting hits the target and keeps the total weight", {
  k <- c(0L, 0L, 1L, 2L, 2L, 3L, 5L)
  w <- c(1, 2, 1, 1, 3, 1, 1)
  t <- tilt_weights(k, w, 2)
  expect_equal(sum(t$weights * k) / sum(t$weights), 2, tolerance = 1e-9)
  expect_equal(sum(t$weights), sum(w))
  expect_gt(t$lambda, 0)
  expect_error(tilt_weights(k, w, 6))
})

test_that("parity progression terms rebuild the mean", {
  k <- c(0L, 1L, 1L, 2L, 2L, 2L, 3L, 4L, 6L)
  w <- rep(1, length(k))
  s <- family_size_summary(k, w)
  t <- ppr_terms(s$none, s$one, s$two, s$three_plus, s$m3)
  expect_equal(ccf_from_ppr(t$p0, t$p1, t$p2, t$m3), mean(k))
})

test_that("Shapley terms add up to the change", {
  a <- ppr_terms(0.12, 0.10, 0.30, 0.48, 1.0)
  b <- ppr_terms(0.22, 0.20, 0.48, 0.10, 0.3)
  phi <- shapley_ccf(a, b)
  expect_equal(sum(phi), ccf_from_ppr(b$p0, b$p1, b$p2, b$m3) - ccf_from_ppr(a$p0, a$p1, a$p2, a$m3))
  same <- shapley_ccf(a, a)
  expect_equal(unname(same), rep(0, 4))
})

test_that("cohort exposure follows women born in t-x-1", {
  jan <- data.table::data.table(year = c(2000L, 2001L), age = c(20L, 21L), pop = c(100, 120))
  e <- cohort_exposure(jan)
  expect_equal(e$cohort, 1979L)
  expect_equal(e$year, 2000L)
  expect_equal(e$pop, 110)
})
