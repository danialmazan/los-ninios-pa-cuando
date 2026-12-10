# Writes the real data used by the Phase 3b sketches into design/directions.html,
# between the DATA markers. Run from the project root after targets::tar_make().
# The sketches are not part of the site: the figure exports under
# exports/web/v1/ are built in Phase 4.

suppressMessages({library(data.table); library(targets)})

# Whole women out of 100: largest remainders, so every birth year adds up to 100.
to_100 <- function(p) {
  x <- 100 * p / sum(p); f <- floor(x)
  i <- order(-(x - f))[seq_len(100 - sum(f))]
  f[i] <- f[i] + 1
  as.integer(f)
}

fs <- tar_read(family_sizes)
sizes <- c("none", "one", "two", "three_plus")
lev <- fs[role == "level"][order(birth_year)]
rng <- fs[role == "range" & version == "survey"][order(birth_year)]
f05 <- list(
  year = lev$birth_year,
  women = unname(lapply(seq_len(nrow(lev)), function(i) to_100(unlist(lev[i, ..sizes])))),
  share = unname(lapply(seq_len(nrow(lev)), function(i) unname(round(100 * unlist(lev[i, ..sizes]), 1)))),
  ccf = round(lev$ccf, 3),
  status = lev$status,
  source = lev$source,
  # Other edge of the range: unadjusted survey shares, women born 1967 on.
  survey = setNames(lapply(seq_len(nrow(rng)), function(i) unname(round(100 * unlist(rng[i, ..sizes]), 1))),
                    rng$birth_year)
)

asfr <- tar_read(f03_asfr)[age %in% 15:49][order(year, age)]
med <- tar_read(f03_percentiles)[order == 1L][order(year)]
tails <- tar_read(f03_tails)[order(year)]
years <- sort(unique(asfr$year))
stopifnot(identical(years, med$year), identical(years, tails$year))
f03 <- list(
  year = years,
  age = 15:49,
  rate = unname(lapply(years, function(y) round(1000 * asfr[year == y, asfr], 1))),
  median_first = round(med$p50, 1),
  under20 = round(100 * tails$under20, 1),
  over40 = round(100 * tails$over40, 1)
)

tokens <- jsonlite::fromJSON("exports/web/v1/meta/tokens.json", simplifyVector = FALSE)
keep <- c("births_latest", "tfr_latest")
out <- list(f05 = f05, f03 = f03, tokens = lapply(tokens[keep], function(t) t[c("es", "en")]))
json <- jsonlite::toJSON(out, auto_unbox = TRUE, digits = NA, na = "null")

path <- "design/directions.html"
html <- readLines(path, encoding = "UTF-8", warn = FALSE)
a <- grep("/* DATA:START */", html, fixed = TRUE); b <- grep("/* DATA:END */", html, fixed = TRUE)
stopifnot(length(a) == 1L, length(b) == 1L, a < b)
writeLines(enc2utf8(c(html[seq_len(a)], paste0("const DATA = ", json, ";"), html[b:length(html)])), path, useBytes = TRUE)
cat("Data written to", path, "\n")
