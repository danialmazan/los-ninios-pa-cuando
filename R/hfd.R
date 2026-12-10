# Human Fertility Database bulk zip (downloaded by hand; never redistributed).

read_hfd <- function(zip, member) {
  txt <- readLines(unz(zip, member), warn = FALSE)
  hdr <- grep("^\\s*Code\\s", txt)[1]
  d <- data.table::fread(text = txt[hdr:length(txt)], header = TRUE)
  d[]
}

hfd_spain_period <- function(zip) {
  tfr <- read_hfd(zip, "tfrRR.txt")[Code == "ESP", .(year = Year, tfr_hfd = TFR)]
  mab <- read_hfd(zip, "mabRR.txt")[Code == "ESP", .(year = Year, mab_hfd = MAB)]
  births <- read_hfd(zip, "totbirthsRR.txt")[Code == "ESP", .(year = Year, births_hfd = Total)]
  Reduce(function(a, b) merge(a, b, by = "year", all = TRUE), list(tfr, mab, births))
}
