# Period fertility from register births and mean female population.

births_by_age_order <- function(mnp) {
  b <- mnp[, .(births = .N), by = .(year, age = fold_age(age), order = pmin(order, 4L), res_abroad)]
  b[]
}

# Age-specific rates (per woman) for ages 15-49 by order group. Births with
# unknown order are spread pro rata within age, as INE does.
asfr_table <- function(births, pop, residents_only = TRUE) {
  b <- if (residents_only) births[res_abroad == FALSE] else births
  b <- b[, .(births = sum(births)), by = .(year, age, order)]
  known <- b[!is.na(order)]
  unknown <- b[is.na(order), .(unk = sum(births)), by = .(year, age)]
  known[, share := births / sum(births), by = .(year, age)]
  known <- merge(known, unknown, by = c("year", "age"), all.x = TRUE)
  known[is.na(unk), unk := 0]
  known[, births := as.numeric(births) + share * unk][, c("share", "unk") := NULL]
  out <- merge(known, pop[age %between% c(15L, 49L)], by = c("year", "age"))
  out[, asfr := births / pop][]
}

period_indicators <- function(asfr) {
  all <- asfr[, .(births = sum(births), asfr = sum(asfr)), by = .(year, age)][, order := 0L]
  x <- data.table::rbindlist(list(all, asfr[, .(year, age, births, asfr, order)]), use.names = TRUE)
  x[, .(tfr = sum(asfr), mab = sum((age + 0.5) * asfr) / sum(asfr), births = sum(births)), by = .(year, order)][order(year, order)]
}
