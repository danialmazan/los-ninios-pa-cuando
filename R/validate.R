# Validation gates (METHODOLOGY §11). Each check returns one row per year and
# measure with our value, the reference value, the difference and pass/fail.

INE_ORDER <- c("Todos" = 0L, "Primero" = 1L, "Segundo" = 2L, "Tercero" = 3L, "Cuarto y más" = 4L)

# tol is absolute; rel adds a tolerance proportional to the reference value.
check_rows <- function(d, measure, ours, ref, source, tol, rel = 0) {
  d[, .(year, measure = measure, ours = get(ours), reference = get(ref), source = source,
        diff = get(ours) - get(ref), tolerance = tol + rel * abs(get(ref)),
        pass = abs(get(ours) - get(ref)) <= tol + rel * abs(get(ref)) + 1e-9)]
}

validate_period <- function(period, ine_tfr, ine_mab) {
  ref <- merge(
    ine_tfr[nationality == "Ambas nacionalidades", .(year, order = INE_ORDER[order], tfr_ine = value)],
    ine_mab[nationality == "Ambas nacionalidades", .(year, order = INE_ORDER[order], mab_ine = value)],
    by = c("year", "order")
  )
  x <- merge(period, ref, by = c("year", "order"))
  x[, label := ifelse(order == 0L, "all", paste0("order ", order, ifelse(order == 4L, "+", "")))]
  data.table::rbindlist(list(
    x[, check_rows(.SD, paste("children per woman,", label), "tfr", "tfr_ine", "INE 1407", 0.01), by = label][, label := NULL],
    x[, check_rows(.SD, paste("mean age at birth,", label), "mab", "mab_ine", "INE 1579", 0.05), by = label][, label := NULL]
  ))
}

validate_births <- function(births_totals, ine_births_cob, ine_nonmarital) {
  cob <- ine_births_cob[`Nacional y Comunidades autónomas` == "Total Nacional" &
                          `Lugar de nacimiento de la madre` %in% c("Total", "España", "Extranjero")]
  cob <- data.table::dcast(cob, Periodo ~ `Lugar de nacimiento de la madre`, value.var = "Total")
  cob <- cob[, .(year = as.integer(Periodo), total_ine = Total, spain_ine = `España`, abroad_ine = Extranjero)]
  nm <- ine_nonmarital[`Totales Territoriales` == "Total Nacional" & Nacionalidad == "Ambas nacionalidades",
                       .(year = as.integer(Periodo), nonmarital_ine = Total)]
  x <- merge(births_totals, cob, by = "year", all.x = TRUE)
  x <- merge(x, nm, by = "year", all.x = TRUE)
  x[, nonmarital_res_pct := 100 * nonmarital_res / (births - abroad_res)]
  # Birthplace: INE's published split differs from the microdata by up to
  # about 70 births a year in 2009-20 (none from 2021), so it is checked to
  # within 0.1% rather than exactly. Not-stated birthplaces (66 in 2025) are
  # counted as born abroad, as INE does.
  x[, born_abroad_or_ns := births - born_spain]
  data.table::rbindlist(list(
    check_rows(x[!is.na(total_ine)], "births, total", "births", "total_ine", "INE 58930", 0),
    check_rows(x[!is.na(spain_ine)], "births, mother born in Spain", "born_spain", "spain_ine", "INE 58930", 0, 0.001),
    check_rows(x[!is.na(abroad_ine)], "births, mother born abroad or not stated", "born_abroad_or_ns", "abroad_ine", "INE 58930", 0, 0.001),
    # INE's share counts births to mothers resident in Spain only.
    check_rows(x[!is.na(nonmarital_ine)], "births outside marriage, %", "nonmarital_res_pct", "nonmarital_ine", "INE 1410", 0.05)
  ))
}

# HFD is a documented comparison, not a gate.
compare_hfd <- function(period, births_totals, hfd_period) {
  x <- merge(period[order == 0L], hfd_period, by = "year")
  x <- merge(x, births_totals[, .(year, births_all = births, abroad_res)], by = "year")
  x[, .(year, tfr, tfr_hfd, tfr_diff = tfr - tfr_hfd, mab, mab_hfd, mab_diff = mab - mab_hfd,
        births_resident = births, births_hfd, births_diff = births - births_hfd)]
}

write_csv_target <- function(x, path) {
  dir.create(dirname(path), showWarnings = FALSE, recursive = TRUE)
  data.table::fwrite(x, path)
  path
}

# Stop the build if any gate fails, so nothing downstream uses a broken series.
assert_gates <- function(...) {
  checks <- data.table::rbindlist(list(...))
  bad <- checks[pass == FALSE]
  if (nrow(bad)) stop(nrow(bad), " validation checks failed, e.g. ", bad$measure[1], " ", bad$year[1])
  checks[, .(n = .N, passed = sum(pass), max_abs_diff = max(abs(diff))), by = .(source, measure)]
}
