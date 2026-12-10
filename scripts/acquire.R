# Download every source in config/sources.yml into data-raw/ and update
# data/sources.lock.json.
#
# Usage: Rscript scripts/acquire.R [group ...] [--refresh]
source("R/acquire.R")
args <- commandArgs(trailingOnly = TRUE)
groups <- setdiff(args, "--refresh")
acquire_all(groups = groups, refresh = "--refresh" %in% args)
