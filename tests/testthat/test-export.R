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
