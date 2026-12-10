# INE Tempus/PC-Axis bulk CSVs: semicolon-separated, UTF-8 with BOM, decimal
# comma and dot thousands separator. Missing values come as "" or "..".

parse_ine_number <- function(x) {
  x <- gsub(".", "", x, fixed = TRUE)
  x <- gsub(",", ".", x, fixed = TRUE)
  suppressWarnings(as.numeric(x))
}

read_ine_csv <- function(path) {
  d <- data.table::fread(path, sep = ";", colClasses = "character", encoding = "UTF-8")
  data.table::setnames(d, sub("^﻿", "", names(d)))
  d[, Total := parse_ine_number(Total)]
  d[]
}

# "1 de enero de 2026" -> list(month = 1, year = 2026)
ine_period_date <- function(x) {
  months <- c(enero = 1, febrero = 2, marzo = 3, abril = 4, mayo = 5, junio = 6, julio = 7,
              agosto = 8, septiembre = 9, octubre = 10, noviembre = 11, diciembre = 12)
  m <- regmatches(x, regexec("^1 de ([a-z]+) de ([0-9]{4})$", x))
  list(
    month = vapply(m, function(z) if (length(z)) months[[z[2]]] else NA_real_, 0),
    year = vapply(m, function(z) if (length(z)) as.numeric(z[3]) else NA_real_, 0)
  )
}

# "15 y menos años" -> 15, "1 año" -> 1, "100 y más años" -> 100
ine_age <- function(x) suppressWarnings(as.integer(sub("^([0-9]+).*$", "\\1", x)))

# INE's official period indicators by nationality and order (tables 1407, 1579).
ine_indicator <- function(path) {
  d <- read_ine_csv(path)[`Totales Territoriales` == "Total Nacional"]
  d[, .(year = as.integer(Periodo), nationality = Nacionalidad,
        order = `Orden de nacimiento`, value = Total)]
}
