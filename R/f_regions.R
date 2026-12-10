# F12: regions, first cut (children per woman, mean age at birth, share of
# births to mothers born abroad, by autonomous community).

PROV_CCAA <- c(
  `4` = 1, `11` = 1, `14` = 1, `18` = 1, `21` = 1, `23` = 1, `29` = 1, `41` = 1,
  `22` = 2, `44` = 2, `50` = 2, `33` = 3, `7` = 4, `35` = 5, `38` = 5, `39` = 6,
  `5` = 7, `9` = 7, `24` = 7, `34` = 7, `37` = 7, `40` = 7, `42` = 7, `47` = 7, `49` = 7,
  `2` = 8, `13` = 8, `16` = 8, `19` = 8, `45` = 8, `8` = 9, `17` = 9, `25` = 9, `43` = 9,
  `3` = 10, `12` = 10, `46` = 10, `6` = 11, `10` = 11, `15` = 12, `27` = 12, `32` = 12, `36` = 12,
  `28` = 13, `30` = 14, `31` = 15, `1` = 16, `20` = 16, `48` = 16, `26` = 17, `51` = 18, `52` = 19
)

# INE's official children per woman (1441) and mean age at birth (1580) by
# autonomous community, all nationalities and birth orders.
ine_regional <- function(tfr_path, mab_path) {
  one <- function(path, name) {
    d <- read_ine_csv(path)[Nacionalidad == "Ambas nacionalidades" & `Orden de nacimiento` == "Todos"]
    d[, .(ccaa = `Comunidades y Ciudades Autónomas`, year = as.integer(Periodo), value = Total)][, measure := name]
  }
  x <- rbind(one(tfr_path, "tfr"), one(mab_path, "mab"))
  x[, ccaa_code := data.table::fifelse(ccaa == "Total Nacional", 0L, as.integer(substr(ccaa, 1, 2)))]
  data.table::dcast(x, ccaa_code + ccaa + year ~ measure, value.var = "value")[order(ccaa_code, year)]
}

# Births by mother's province of residence and whether she was born abroad
# (all records; residence abroad excluded).
births_origin_prov <- function(mnp) {
  if (mnp$year[1] < 2007L) return(NULL)
  mnp[res_abroad == FALSE, .(births = .N, abroad = sum(born_abroad %in% TRUE),
                             known = sum(!is.na(born_abroad))), by = .(year, prov = res_prov)]
}
regional_abroad_share <- function(bop) {
  bop[, ccaa_code := as.integer(PROV_CCAA[as.character(prov)])]
  x <- bop[!is.na(ccaa_code), .(births = sum(births), abroad = sum(abroad), known = sum(known)), by = .(year, ccaa_code)]
  tot <- bop[, .(births = sum(births), abroad = sum(abroad), known = sum(known)), by = year][, ccaa_code := 0L]
  rbind(x, tot)[, born_abroad_share := abroad / known][order(ccaa_code, year)]
}

regions_table <- function(ine_reg, share) {
  merge(ine_reg, share[, .(ccaa_code, year, born_abroad_share)], by = c("ccaa_code", "year"), all.x = TRUE)
}
