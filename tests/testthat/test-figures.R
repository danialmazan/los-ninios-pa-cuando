test_that("births split adds up to the change", {
  mk <- function(y, women, rates) data.table::data.table(
    year = y, age = 15:17, births = women * c(0.3, 0.3, 0.4) * rates, pop = women * c(0.3, 0.3, 0.4),
    women = women, rate = rates, mix = c(0.3, 0.3, 0.4))
  inp <- rbind(mk(2000L, 1000, c(0.01, 0.05, 0.08)), mk(2001L, 900, c(0.02, 0.04, 0.06)))
  inp[year == 2001L, mix := c(0.2, 0.3, 0.5)]
  s <- births_split(inp, list(c(2000L, 2001L)))
  expect_equal(s$women + s$age_mix + s$rates, s$change, tolerance = 1e-9)
})

test_that("mean-age split by band adds up", {
  asfr <- data.table::data.table(year = rep(c(1990L, 2000L), each = 35), age = rep(15:49, 2), order = 1L,
                                 asfr = c(dnorm(15:49, 27, 5), dnorm(15:49, 31, 5)) / 10)
  b <- mab_by_band(asfr, list(c(1990L, 2000L)))
  expect_equal(sum(b$share_term + b$within_term), b$mab_to[1] - b$mab_from[1], tolerance = 1e-9)
})

test_that("Kitagawa education split adds up", {
  ep <- data.table::data.table(group = rep(c("a", "b"), each = 3), edu3 = rep(c("low", "medium", "high"), 2),
                               share = c(0.8, 0.15, 0.05, 0.3, 0.3, 0.4), ccf = c(2.6, 2.2, 2.0, 1.6, 1.4, 1.4),
                               none = c(0.1, 0.2, 0.3, 0.17, 0.22, 0.25), version = "census")
  s <- education_mix_split(ep, list(c("a", "b")), "ccf")
  expect_equal(s$mix + s$within, s$value_to - s$value_from, tolerance = 1e-12)
})

test_that("register codes map to ECP birth regions", {
  expect_equal(birth_region(c(108L, 128L, 125L, 228L, 303L, 326L, 343L, 407L, 501L)),
               c("España", "UE27_2020 sin España", "Europa menos UE27_2020", "África", "América del Norte",
                 "Centro América y Caribe", "Sudamérica", "Asia", "Oceanía"))
})

test_that("tokens format numbers for each language", {
  t <- tok("x", 321684, "number", 0L, "test")
  expect_equal(c(t$es, t$en), c("321.684", "321,684"))
  p <- tok("p", 0.3429, "percent", 1L, "test")
  expect_equal(c(p$es, p$en), c("34,3 %", "34.3%"))
})

test_that("cheque-bebé model recovers a known step", {
  set.seed(1)
  m <- data.table::data.table(year = rep(2003:2013, each = 12), month = rep(1:12, 11))
  m[, ym := ym(year, month)]
  m[, conceptions := round(40000 * exp(0.05 * (ym >= INTRO_YM) - 0.01 * (ym - min(ym)) / 12 +
                                         0.03 * sin(month)) * exp(rnorm(.N, 0, 0.005)))]
  f <- its_fit(m, ym(2003L, 1L), ym(2013L, 12L), steps = c(intro = INTRO_YM))
  expect_equal(f$effect_pct, 100 * (exp(0.05) - 1), tolerance = 0.5)
})
