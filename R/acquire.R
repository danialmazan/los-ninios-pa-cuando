# Cached downloads with a provenance lock.
#
# Every source is listed in config/sources.yml. Files land in data-raw/<key>
# (git-ignored) and are downloaded only once unless refreshed. Their URL, size,
# SHA-256 and retrieval date are recorded in data/sources.lock.json, which is
# committed. The retrieval date only changes when the file's content changes,
# so reruns leave the lock byte-identical.

LOCK_PATH <- "data/sources.lock.json"

raw_dir <- function() Sys.getenv("LNPC_RAW_DIR", "data-raw")

raw_path <- function(key) file.path(raw_dir(), key)

read_lock <- function(path = LOCK_PATH) {
  if (!file.exists(path)) return(list())
  entries <- jsonlite::read_json(path)$files
  stats::setNames(entries, vapply(entries, `[[`, "", "key"))
}

write_lock <- function(entries, path = LOCK_PATH) {
  dir.create(dirname(path), recursive = TRUE, showWarnings = FALSE)
  entries <- entries[order(names(entries))]
  jsonlite::write_json(list(files = unname(entries)), path, auto_unbox = TRUE, pretty = TRUE)
}

encode_url <- function(url) gsub(" ", "%20", url, fixed = TRUE)

fetch_one <- function(key, url, lock, refresh = FALSE, manual = FALSE, downloaded = NULL) {
  dest <- raw_path(key)
  if (manual) {
    if (!file.exists(dest)) stop("manual source missing; download it by hand to ", dest)
  } else if (refresh || !file.exists(dest)) {
    dir.create(dirname(dest), recursive = TRUE, showWarnings = FALSE)
    tmp <- paste0(dest, ".part")
    message("GET ", key)
    h <- curl::new_handle(failonerror = TRUE, connecttimeout = 60, low_speed_time = 120, low_speed_limit = 1000)
    curl::curl_download(encode_url(url), tmp, quiet = TRUE, handle = h)
    file.rename(tmp, dest)
  }
  sha <- digest::digest(file = dest, algo = "sha256")
  prev <- lock[[key]]
  retrieved <- if (!is.null(downloaded)) {
    downloaded
  } else if (!is.null(prev) && identical(prev$sha256, sha)) {
    prev$retrieved
  } else {
    format(Sys.Date())
  }
  list(key = key, url = url, bytes = file.size(dest), sha256 = sha, retrieved = retrieved)
}

acquire_all <- function(config = "config/sources.yml", groups = NULL, refresh = FALSE) {
  cfg <- yaml::read_yaml(config)
  if (length(groups)) cfg <- cfg[groups]
  lock <- read_lock()
  failed <- character()
  for (g in names(cfg)) {
    for (f in cfg[[g]]$files) {
      e <- tryCatch(
        fetch_one(f$key, f$url, lock, refresh, isTRUE(cfg[[g]]$manual), f$downloaded),
        error = function(err) {
          message("FAILED ", f$key, ": ", conditionMessage(err))
          NULL
        }
      )
      if (is.null(e)) {
        failed <- c(failed, f$key)
      } else {
        e$group <- g
        # Re-read before writing so concurrent runs never drop each other's entries.
        lock <- read_lock()
        lock[[f$key]] <- e
        write_lock(lock)
      }
    }
  }
  message(sprintf("%d files in lock, %.0f MB; %d failed", length(lock),
                  sum(vapply(lock, function(x) as.numeric(x$bytes), 0)) / 1e6, length(failed)))
  if (length(failed)) message("Failed: ", paste(failed, collapse = ", "))
  invisible(lock)
}
