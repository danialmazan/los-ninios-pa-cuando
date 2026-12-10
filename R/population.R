# Women by single year of age from INE's Estadística Continua de Población
# (table 56934, quarterly stocks from 1971).

ecp_women <- function(path) {
  d <- read_ine_csv(path)
  d <- d[Sexo == "Mujeres" & `Edad simple` != "Todas las edades"]
  dt <- ine_period_date(d$Periodo)
  d[, `:=`(month = as.integer(dt$month), year = as.integer(dt$year), age = ine_age(`Edad simple`))]
  d <- d[month %in% c(1L, 7L)]
  d[, .(year, month, age, pop = Total)][order(year, month, age)]
}

# Mean female population of each year by age. method "jan" = average of the
# 1 January stocks of t and t+1 (our default); "jul" = 1 July stock of t.
mean_women <- function(stocks, method = c("jan", "jul")) {
  method <- match.arg(method)
  if (method == "jul") return(stocks[month == 7L, .(year, age, pop)])
  j <- stocks[month == 1L, .(year, age, pop)]
  nxt <- data.table::copy(j)[, year := year - 1L]
  out <- merge(j, nxt, by = c("year", "age"), suffixes = c("", "_next"))
  out[, .(year, age, pop = (pop + pop_next) / 2)]
}

# Women by single age and birth region (ECP table 56938, 2002+). Only 1 January
# stocks for all nationalities are kept; the file is large, so it is filtered
# with awk before parsing.
ecp_women_birthplace <- function(path) {
  cmd <- sprintf("awk -F';' 'NR==1 || ($1==\"Mujeres\" && $3==\"Total\" && $5 ~ /^1 de enero/)' %s", shQuote(path))
  d <- data.table::fread(cmd = cmd, sep = ";", colClasses = "character", encoding = "UTF-8")
  data.table::setnames(d, sub("^﻿", "", names(d)))
  d <- d[`Edad simple` != "Todas las edades"]
  d[, `:=`(year = as.integer(sub(".* de ([0-9]{4})$", "\\1", Periodo)),
           age = ine_age(`Edad simple`), pop = parse_ine_number(Total))]
  d[, .(year, age, birthplace = `País de nacimiento`, pop)][order(birthplace, year, age)]
}

# Women by 5-year age group and country of birth (ECP table 56937, 2002+).
ecp_women_country <- function(path) {
  cmd <- sprintf("awk -F';' 'NR==1 || ($3==\"Mujeres\" && $4 ~ /^1 de enero/)' %s", shQuote(path))
  d <- data.table::fread(cmd = cmd, sep = ";", colClasses = "character", encoding = "UTF-8")
  data.table::setnames(d, sub("^﻿", "", names(d)))
  d <- d[`Grupo quinquenal de edad` != "Todas las edades"]
  d[, `:=`(year = as.integer(sub(".* de ([0-9]{4})$", "\\1", Periodo)),
           age5 = as.integer(sub("^(De )?([0-9]+).*$", "\\2", `Grupo quinquenal de edad`)),
           pop = parse_ine_number(Total))]
  d[, .(year, age5, country = `País de nacimiento`, pop)][order(country, year, age5)]
}

# Mean of the 1 January stocks of t and t+1, for any extra grouping columns.
mean_jan <- function(stocks, by) {
  nxt <- data.table::copy(stocks)[, year := year - 1L]
  out <- merge(stocks, nxt, by = c("year", by), suffixes = c("", "_next"))
  out[, pop := (pop + pop_next) / 2][, pop_next := NULL][]
}
