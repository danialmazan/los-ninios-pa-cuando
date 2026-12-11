# F09: women born abroad (METHODOLOGY §8).
#
# Births by the mother's country of birth (register, 2007+) over women by
# country of birth (ECP 56937, 5-year ages; ECP 56938, single ages by region).
# Countries follow ECP's own categories: named countries, "other country of"
# each region, and ECP's region groups. Register country codes are INE's
# (layout_2016.xlsx, sheet Tablas3).

EU27_CODES <- c(102:104, 106:107, 109:113, 115, 117:118, 121:123, 126, 128, 131, 136, 141:144, 146:147, 159)
birth_region <- function(code) {
  code <- as.integer(code)
  data.table::fcase(
    code == 108L, "España",
    code %in% EU27_CODES, "UE27_2020 sin España",
    code %/% 100L == 1L, "Europa menos UE27_2020",
    code %/% 100L == 2L, "África",
    code %in% c(301:303, 370:371, 396), "América del Norte",
    code %in% c(310:329, 352:354, 380:393, 397), "Centro América y Caribe",
    code %/% 100L == 3L, "Sudamérica",
    code %/% 100L == 4L, "Asia",
    code %/% 100L == 5L, "Oceanía"
  )
}
REGION_OTHER <- c("UE27_2020 sin España" = "Otro país de la Unión Europea sin España",
                  "Europa menos UE27_2020" = "Otro país del resto de Europa",
                  "África" = "Otro país de África", "Asia" = "Otro país de Asia",
                  "Centro América y Caribe" = "Otros países de Centro América y Caribe",
                  "Sudamérica" = "Otro país de Sudamérica", "Oceanía" = "Oceanía",
                  "América del Norte" = "América del Norte")

# Code -> ECP country category, from the layout's code list and the ECP names.
country_map <- function(layout_xlsx, ecp_countries) {
  d <- as.data.frame(suppressMessages(readxl::read_excel(layout_xlsx, sheet = "Tablas3", col_names = FALSE)))
  d <- d[grepl("^[0-9]{3}$", d[[1]]), 1:2]
  m <- data.table::data.table(code = as.integer(d[[1]]), name = trimws(d[[2]]))
  m[, region := birth_region(code)]
  m[, category := data.table::fifelse(name %in% ecp_countries, name, REGION_OTHER[region])]
  m[region == "España", category := "España"][]
}

# Births to resident mothers by country code, age and year (2007+), and
# counts by origin for every year from 1996 (all records).
births_by_origin <- function(mnp) {
  if (mnp$year[1] < 1996L) return(NULL)
  mnp[, .(births = .N, foreign = sum(foreign %in% TRUE), foreign_known = sum(!is.na(foreign)),
          abroad = sum(born_abroad %in% TRUE), abroad_known = sum(!is.na(born_abroad))), by = year]
}
births_by_country_age <- function(mnp) {
  if (mnp$year[1] < 2007L) return(NULL)
  mnp[res_abroad == FALSE, .(births = .N), by = .(year, cob = data.table::fifelse(born_abroad %in% FALSE, 108L, cob), born_abroad, age = fold_age(age))]
}

# Share of births to mothers born abroad (2007+) and to foreign nationals (1996+).
origin_shares <- function(bo) {
  bo[, .(year, births,
         foreign_nat = data.table::fifelse(foreign_known > 0, foreign / foreign_known, NA_real_),
         born_abroad = data.table::fifelse(abroad_known > 0.5 * births, abroad / abroad_known, NA_real_))][order(year)]
}

# Women born elsewhere in Europe as one group: ECP switches from EU-28 to
# EU-27 (2020) groups in 2020-21, so the two European groups are combined from
# the 1 January stocks before averaging. Oceania (about 100 births a year) is
# left inside the born-abroad total only.
birthplace_regions_jan <- function(jan) {
  eu27 <- c("UE27_2020 sin España", "Europa menos UE27_2020")
  eu28 <- c("UE28 sin España", "Europa menos UE28")
  e <- jan[birthplace %in% c(eu27, eu28) & !is.na(pop)]
  e[, set := data.table::fifelse(birthplace %in% eu27, "eu27", "eu28")]
  e <- e[, .(pop = sum(pop), n = .N), by = .(year, age, set)]
  e <- e[n == 2L][order(year, age, set)][, .SD[1], by = .(year, age)]  # eu27 first when both exist
  rbind(jan[!birthplace %in% c(eu27, eu28, "Oceanía")],
        e[, .(year, age, birthplace = "Europa sin España", pop)])
}

# Children per woman by birth region, single ages 15-49. Births with no
# birthplace, or abroad with no country, are spread pro rata within year and age.
region_tfr <- function(bca, map, women_birthplace_jan) {
  b <- merge(bca, map[, .(cob = code, region)], by = "cob", all.x = TRUE)
  b[born_abroad %in% FALSE, region := "España"]
  b[region %in% c("UE27_2020 sin España", "Europa menos UE27_2020"), region := "Europa sin España"]
  tot <- b[, .(all = sum(births)), by = .(year, age)]
  known <- b[!is.na(region)]
  known <- merge(known, tot, by = c("year", "age"))
  known[, births := as.numeric(births)] # integer births would drop the fractions below
  known[, births := births * all / sum(births), by = .(year, age)][, all := NULL]
  kk <- rbind(known[region != "Oceanía", .(births = sum(births)), by = .(year, age, region)],
              known[region != "España", .(births = sum(births), region = "Extranjero"), by = .(year, age)],
              tot[, .(year, age, births = all, region = "Total")])
  pop <- mean_jan(birthplace_regions_jan(women_birthplace_jan), c("birthplace", "age"))
  pop <- pop[age >= 15L & age <= 49L, .(year, age, region = birthplace, pop)]
  r <- merge(kk, pop, by = c("year", "age", "region"))
  r[, .(tfr = sum(births / pop), births = sum(births)), by = .(year, region)][order(region, year)]
}

# Children per woman by country of birth, 5-year age groups (15-19 ... 45-49),
# pooled over 3-year windows; shown when the window has 1,000+ births.
country_tfr <- function(bca, map, women_country, window = 3L, min_births = 1000L) {
  b <- merge(bca[born_abroad %in% TRUE], map[, .(cob = code, category, region)], by = "cob")
  b[, age5 := pmin(45L, pmax(15L, 5L * (age %/% 5L)))]
  last <- max(b$year)
  b[, win := last - window * ((last - year) %/% window)]
  bb <- b[, .(births = sum(births)), by = .(win, category, region, age5)]
  p <- women_country[age5 >= 15L & age5 <= 45L & year >= 2007L & year <= last]
  p[, win := last - window * ((last - year) %/% window)]
  pp <- p[, .(pop = sum(pop)), by = .(win, category = country, age5)]
  r <- merge(bb, pp, by = c("win", "category", "age5"))
  out <- r[, .(tfr = 5 * sum(births / pop), births = sum(births), years = paste(win - window + 1L, win, sep = "-")),
           by = .(win, category, region)]
  out[, shown := births >= min_births & !grepl("^Otro", category) & category != region][order(win, -tfr)]
}

# Contribution of women born abroad: TFR(all) - TFR(Spain-born), as the
# "Spain-born only" Scenario.
abroad_contribution <- function(rt) {
  w <- data.table::dcast(rt[region %in% c("Total", "España", "Extranjero")], year ~ region, value.var = "tfr")
  w[, .(year, tfr_all = Total, tfr_spain_born = `España`, tfr_born_abroad = Extranjero,
        contribution = Total - `España`)]
}

# Born-abroad rates, change between two years split at each 5-year age into
# the country mix and the rates within each country category (Kitagawa);
# summed over ages it splits their children per woman.
abroad_mix_split <- function(bca, map, women_country, from = 2007L, to = max(bca$year)) {
  b <- merge(bca[born_abroad %in% TRUE & year %in% c(from, to)], map[, .(cob = code, category)], by = "cob")
  b[, age5 := pmin(45L, pmax(15L, 5L * (age %/% 5L)))]
  b <- b[, .(births = sum(births)), by = .(year, category, age5)]
  p <- women_country[year %in% c(from, to) & age5 >= 15L & age5 <= 45L & !country %in% c(
    "Total", "España", "Extranjero", names(REGION_OTHER)[!names(REGION_OTHER) %in% c("Oceanía", "América del Norte")],
    "UE28 sin España", "Europa menos UE28", "África", "Asia", "Sudamérica", "Centro América y Caribe")]
  p <- p[, .(year, category = country, age5, pop)]
  x <- merge(p, b, by = c("year", "category", "age5"), all.x = TRUE)
  x[is.na(births), births := 0]
  x[, `:=`(share = pop / sum(pop), rate = births / pop), by = .(year, age5)]
  w <- data.table::dcast(x, category + age5 ~ year, value.var = c("share", "rate"), fill = 0)
  sa <- w[[paste0("share_", from)]]; sb <- w[[paste0("share_", to)]]
  ra <- w[[paste0("rate_", from)]]; rb <- w[[paste0("rate_", to)]]
  data.table::data.table(from = from, to = to,
                         tfr_from = 5 * sum(sa * ra), tfr_to = 5 * sum(sb * rb),
                         mix = 5 * sum((sb - sa) * (ra + rb) / 2),
                         within = 5 * sum((sa + sb) / 2 * (rb - ra)))
}
