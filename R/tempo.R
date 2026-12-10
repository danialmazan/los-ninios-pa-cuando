# Bongaarts-Feeney tempo adjustment by birth order.
# adjTFR_i(t) = TFR_i(t) / (1 - r_i(t)), r_i(t) = (MAB_i(t+1) - MAB_i(t-1)) / 2.
# "yearly" uses single-year inputs; "smoothed" first takes centred 3-year means
# of TFR_i and MAB_i. The overall figure is the sum over orders 1..4+.

bongaarts_feeney <- function(period, smooth = c("yearly", "smoothed")) {
  smooth <- match.arg(smooth)
  x <- data.table::copy(period[order > 0L])[order(order, year)]
  if (smooth == "smoothed") {
    x[, `:=`(tfr = data.table::frollmean(tfr, 3, align = "center"),
             mab = data.table::frollmean(mab, 3, align = "center")), by = order]
  }
  x[, r := (data.table::shift(mab, -1L) - data.table::shift(mab, 1L)) / 2, by = order]
  x[, adj := tfr / (1 - r)]
  out <- x[, .(tfr = sum(tfr), adj_tfr = if (anyNA(adj)) NA_real_ else sum(adj)), by = year]
  out[, `:=`(later = tfr - adj_tfr, method = smooth)][]
}
