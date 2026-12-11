# Web exports (docs/PLAN.md section 2): one JSON file per figure under
# exports/web/v1/figures/, plus a manifest with checksums and size budgets.
# Output is deterministic: no timestamps and fixed rounding.

WEB_DIR <- "exports/web/v1"
FIGURE_BUDGET_GZ <- 150 * 1024
TOTAL_BUDGET_GZ <- 1.5 * 1024^2

# Whole women out of 100: largest remainders, so every birth year adds up to 100.
to_100 <- function(p) {
  x <- 100 * p / sum(p); f <- floor(x)
  i <- order(-(x - f))[seq_len(100 - sum(f))]
  f[i] <- f[i] + 1
  as.integer(f)
}

# Sources of a figure, from the lock: one entry per source group, with the
# citation, licence, number of files and latest download date.
provenance <- function(patterns, lock_file, sources_file) {
  lock <- data.table::rbindlist(jsonlite::fromJSON(lock_file, simplifyVector = FALSE)$files)
  yml <- yaml::read_yaml(sources_file)
  hit <- lock[Reduce(`|`, lapply(patterns, grepl, x = key))]
  found <- vapply(patterns, function(p) any(grepl(p, lock$key)), logical(1))
  if (!all(found)) stop("Not in the sources lock: ", paste(patterns[!found], collapse = ", "))
  unname(lapply(unique(hit$group), function(g) {
    x <- hit[group == g]
    list(group = g, citation = yml[[g]]$citation, licence = yml[[g]]$licence, files = nrow(x),
         retrieved = max(x$retrieved), urls = if (nrow(x) <= 4) as.list(x$url) else list(x$url[1], x$url[nrow(x)]))
  }))
}

rows <- function(m) unname(lapply(seq_len(nrow(m)), function(i) unname(unlist(m[i]))))

# F05: family sizes by birth year ------------------------------------------
figure_f05 <- function(family_sizes, sources, pending = c(1974L, 1980L)) {
  sizes <- c("none", "one", "two", "three_plus")
  lev <- family_sizes[role == "level"][order(birth_year)]
  rng <- family_sizes[role == "range" & version == "survey"][order(birth_year)]
  stopifnot(!anyNA(lev[, ..sizes]), identical(lev$birth_year, min(lev$birth_year):max(lev$birth_year)))
  change <- which(lev$source[-1] != lev$source[-nrow(lev)]) + 1L
  list(
    id = "f05", tier = NA, units = list(women = "women out of 100", share = "percent of women", ccf = "children per woman"),
    sizes = sizes,
    year = lev$birth_year,
    women = unname(lapply(rows(lev[, ..sizes]), to_100)),
    share = lapply(rows(lev[, ..sizes]), function(r) round(100 * r, 1)),
    ccf = round(lev$ccf, 3),
    kind = lev$status,
    source = lev$source,
    # Other edge of the range for modelled years: the unadjusted survey.
    unadjusted = list(year = rng$birth_year, share = lapply(rows(rng[, ..sizes]), function(r) round(100 * r, 1))),
    source_changes = lev$birth_year[change],
    pending = list(from = pending[1], to = pending[2]),
    provenance = list(sources = sources, caveats = c("census_change_1946", "survey_calibrated_to_register"))
  )
}

# F03: age-specific rates and percentiles by birth order --------------------
# Groups: all births, first, second, third or later. An age with no births of
# that order is an observed zero; a missing population would stay missing.
figure_f03 <- function(asfr, births_age_months, tails, sources) {
  groups <- list(all = 1:4, first = 1L, second = 2L, third_plus = 3:4)
  years <- sort(unique(asfr$year)); ages <- 15:49
  grid <- data.table::CJ(year = years, age = ages)
  stopifnot(nrow(unique(asfr[, .(year, age)])) == nrow(grid))
  rate <- lapply(groups, function(g) {
    x <- merge(grid, asfr[order %in% g, .(asfr = sum(asfr)), by = .(year, age)], by = c("year", "age"), all.x = TRUE)
    x[is.na(asfr), asfr := 0]
    unname(lapply(years, function(y) round(1000 * x[year == y][order(age), asfr], 1)))
  })
  am <- births_age_months
  pct <- lapply(groups, function(g) {
    x <- if (length(g) == 4L) am[order == 0L] else am[order %in% g]
    p <- age_percentiles(x[, .(N = sum(N)), by = .(year, age_m)][, order := 1L])
    stopifnot(identical(p$year, years))
    lapply(p[, .(p10, p25, p50, p75, p90)], round, 1)
  })
  stopifnot(identical(tails$year, years))
  list(
    id = "f03", tier = NA, kind = "observed",
    units = list(rate = "births per 1,000 women", percentiles = "years of age", under20 = "percent of births", over40 = "percent of births"),
    year = years, age = ages, rate = rate, percentiles = pct,
    under20 = round(100 * tails$under20, 1), over40 = round(100 * tails$over40, 1),
    provenance = list(sources = sources, caveats = c("rates_residents_only", "first_births_over_reported"))
  )
}

# F01: children per woman and births since 1922, and peers in the latest year
# that every one of them has. Spain is INE's official figure (ADR 0001).
figure_f01 <- function(long_run, peers, covid, sources) {
  stopifnot(identical(long_run$year, min(long_run$year):max(long_run$year)), !anyNA(long_run$tfr))
  one <- peers[code != "EU27_2020"]
  last <- min(one[, max(year), by = code]$V1)
  p <- rbind(one[year == last, .(code, tfr, source)],
             long_run[year == last, .(code = "ES", tfr, source)])[order(-tfr)]
  # Births in December 2020 and January 2021 against what 2017-2019 would predict.
  dip <- covid[(year == 2020L & month == 12L) | (year == 2021L & month == 1L)]
  stopifnot(nrow(dip) == 2L)
  list(
    id = "f01", tier = NA, kind = "observed", units = list(tfr = "children per woman", births = "births"),
    year = long_run$year, tfr = round(long_run$tfr, 2), births = round(long_run$births),
    lower_quality_until = max(long_run[quality == "lower", year]),
    peers = list(year = last, code = p$code, tfr = round(p$tfr, 2), source = p$source),
    covid_dip_pct = round(100 * (sum(dip$births) / sum(dip$expected) - 1), 1),
    provenance = list(sources = sources, caveats = c("before_1975_lower_quality"))
  )
}

# F02: change in births between two years, split into the number of women,
# their ages and the rates at each age. Births to resident mothers aged 15-49.
figure_f02 <- function(split, sources) {
  x <- split[order(-from)]
  stopifnot(all(abs(x$women + x$age_mix + x$rates - x$change) < 1e-6))
  list(
    id = "f02", tier = "component", kind = "observed", units = list(births = "births"),
    pairs = lapply(seq_len(nrow(x)), function(i) lapply(as.list(x[i]), round)),
    provenance = list(sources = sources, caveats = c("resident_mothers_15_49"))
  )
}

# F04: children per woman and the band of timing-adjusted figures.
figure_f04 <- function(timing, sources) {
  b <- timing$band[order(year)]
  list(
    id = "f04", tier = "component", units = list(tfr = "children per woman", low = "children per woman", high = "children per woman"),
    year = b$year, tfr = round(b$tfr, 3), low = round(b$adj_low, 3), high = round(b$adj_high, 3),
    # Years where only one method is available, so there is no range to show.
    single = b$year[b$n_methods == 1L],
    provenance = list(sources = sources, caveats = c("timing_adjustment_modelled"))
  )
}

# F06: for every pair of birth years, the part of the change in completed
# fertility due to childlessness. The rest is due to smaller families.
# none[[i]][[j]] is for year[i] -> year[i + j]. Four decimals, so that the
# differences the site works out round to the same figures as the text tokens.
figure_f06 <- function(family_sizes, sources) {
  lev <- family_sizes[role == "level"][order(birth_year)]
  y <- lev$birth_year
  i <- seq_len(length(y) - 1L)
  pairs <- none_fewer(family_sizes[role == "level"], unlist(lapply(i, function(a) lapply(y[(a + 1L):length(y)], function(b) c(y[a], b))), recursive = FALSE))
  stopifnot(nrow(pairs) == length(y) * (length(y) - 1) / 2, all(abs(pairs$none + pairs$fewer - pairs$change) < 1e-9))
  list(
    id = "f06", tier = "component", units = list(ccf = "children per woman", none = "children per woman"),
    year = y, ccf = round(lev$ccf, 4), kind = lev$status,
    none = lapply(i, function(a) I(round(pairs[from == y[a]][order(to), none], 4))),
    provenance = list(sources = sources, caveats = c("survey_calibrated_to_register"))
  )
}

# F07: women out of 100 still childless at each age, by birth year. Rows end
# at the last age every woman of that birth year had reached.
figure_f07 <- function(childless, sources) {
  x <- childless[order(birth_year, age)]
  by <- split(x, x$birth_year)
  stopifnot(all(vapply(by, function(d) identical(as.integer(d$age), min(x$age):max(d$age)), logical(1))))
  list(
    id = "f07", tier = NA, units = list(childless = "percent of women"),
    year = as.integer(names(by)), first_age = min(x$age),
    kind = vapply(by, function(d) d$status[1], "", USE.NAMES = FALSE),
    childless = unname(lapply(by, function(d) I(round(100 * d$childless, 1)))),
    women = vapply(by, function(d) min(d$women), numeric(1), USE.NAMES = FALSE),
    provenance = list(sources = sources, caveats = c("survey_calibrated_to_register"))
  )
}

write_figure <- function(fig, dir = file.path(WEB_DIR, "figures")) {
  dir.create(dir, recursive = TRUE, showWarnings = FALSE)
  path <- file.path(dir, paste0(fig$id, ".json"))
  writeLines(jsonlite::toJSON(fig, auto_unbox = TRUE, digits = NA, na = "null"), path, useBytes = TRUE)
  path
}

write_manifest <- function(files, path = file.path(WEB_DIR, "manifest.json")) {
  m <- lapply(sort(files), function(f) {
    raw <- readBin(f, "raw", file.size(f))
    list(path = sub(paste0("^", WEB_DIR, "/"), "", f), bytes = length(raw),
         gzip = length(memCompress(raw, "gzip")), budget_gzip = FIGURE_BUDGET_GZ,
         sha256 = digest::digest(f, algo = "sha256", file = TRUE))
  })
  gz <- vapply(m, `[[`, numeric(1), "gzip")
  if (any(gz > FIGURE_BUDGET_GZ)) stop("Over the size budget: ", paste(vapply(m[gz > FIGURE_BUDGET_GZ], `[[`, "", "path"), collapse = ", "))
  if (sum(gz) > TOTAL_BUDGET_GZ) stop("The release is over its total size budget")
  writeLines(jsonlite::toJSON(list(version = "v1", budget_gzip_total = TOTAL_BUDGET_GZ, files = m),
                              auto_unbox = TRUE, pretty = TRUE, digits = NA), path, useBytes = TRUE)
  path
}
