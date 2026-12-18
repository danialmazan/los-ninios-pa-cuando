# The 1999 survey, matched to the census, and the family sizes of the figure.

women <- function(children, desired = children, year = 1955L, abroad = FALSE, weight = 1) {
  data.table(birth_year = year, born_abroad = abroad, children = children, desired = desired, weight = weight, age = 44L)
}

test_that("matching to the census gives each birth year the census's family sizes", {
  w <- rbind(women(c(0L, 1L, 2L, 2L, 3L, 5L), weight = c(1, 2, 1, 3, 1, 2)), women(c(0L, 1L, 2L, 3L), year = 1956L))
  sizes <- data.table(birth_year = 1955:1956, none = c(.2, .1), one = c(.1, .4), two = c(.4, .3), three_plus = c(.3, .2))
  m <- match_family_sizes(w, sizes)
  for (y in 1955:1956) {
    d <- m[birth_year == y]
    expect_equal(size_shares(d$children, d$weight_cal), unlist(sizes[birth_year == y, -1], use.names = FALSE))
    expect_equal(sum(d$weight_cal), sum(d$weight)) # no year gains or loses weight
  }
  # Within three or more, the women keep their weights relative to each other.
  expect_equal(m[birth_year == 1955L & children == 5L, weight_cal] / m[birth_year == 1955L & children == 3L, weight_cal], 2)
})

test_that("women born abroad, with no answer or without census data are left out", {
  w <- rbind(women(0:3), women(2L, abroad = TRUE), women(NA_integer_, desired = 1L), women(2L, year = 1970L))
  m <- match_family_sizes(w, data.table(birth_year = 1955L, none = .25, one = .25, two = .25, three_plus = .25))
  expect_equal(is.na(m$weight_cal), c(rep(FALSE, 4), rep(TRUE, 3)))
})

test_that("a birth year with no woman of some size is not matched", {
  m <- match_family_sizes(women(1:3), data.table(birth_year = 1955L, none = .25, one = .25, two = .25, three_plus = .25))
  expect_true(all(is.na(m$weight_cal)))
})

test_that("the summary has the sizes wanted and had, and the gap between the averages", {
  g <- gap_summary(women(c(0L, 1L, 2L, 4L), desired = c(2L, 2L, 2L, 3L)), "weight")
  expect_equal(g$have_sizes[[1]], rep(.25, 4))
  expect_equal(g$wanted_sizes[[1]], c(0, 0, .75, .25))
  expect_equal(g$gap, 9 / 4 - 7 / 4)
  expect_equal(g$effective, 4)
})
