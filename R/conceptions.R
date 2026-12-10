# Monthly births by estimated month of conception (for the cheque-bebé
# interrupted time series). Births are placed mid-month; conception is
# (weeks of gestation - 2) weeks earlier, or 37 weeks earlier when weeks are
# missing or implausible (< 20 or > 45).

conception_month <- function(year, month, weeks) {
  wk <- data.table::fifelse(!is.na(weeks) & weeks >= 20L & weeks <= 45L, weeks, 39L)
  birth <- as.Date(sprintf("%d-%02d-15", year, month))
  conc <- birth - (wk - 2L) * 7L
  as.integer(format(conc, "%Y")) * 12L + as.integer(format(conc, "%m")) - 1L
}

births_by_conception <- function(mnp) {
  if (mnp$year[1] < 1980L) return(NULL)
  d <- mnp[!is.na(month)]
  d[, cm := conception_month(year, month, weeks)]
  d[, .(births = .N, weeks_known = sum(!is.na(weeks))),
    by = .(conc_year = cm %/% 12L, conc_month = cm %% 12L + 1L, birth_year = year, birth_month = month,
           first = order %in% 1L, foreign)][]
}
