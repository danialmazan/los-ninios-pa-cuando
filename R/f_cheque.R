# F11: the cheque-bebé (METHODOLOGY §10).
#
# The 2,500-euro birth benefit was announced on 3 July 2007 for births from
# that day, and its end was announced in May 2010 for births from 1 January
# 2011. Conceptions from July 2007 could respond to the announcement;
# conceptions from April 2010 would be born after the end of 2010.

INTRO_YM <- 2007L * 12L + 7L
CANCEL_YM <- 2010L * 12L + 4L
ym <- function(year, month) year * 12L + month

# Published estimates the result is compared with: percent change in birth
# rates, both from González & Trommlerová (2023), Journal of Human Resources
# 58(3), 783-818 (abstract read 11 December 2026). González (2013), American
# Economic Journal: Economic Policy 5(3), also finds a rise at the start.
CHEQUE_BENCHMARKS <- data.table::data.table(
  study = "González & Trommlerová (2023)",
  event = c("introduction", "cancellation"),
  effect_pct = c(3, -6)
)

monthly_conceptions <- function(bc, from = 2000L, to = 2015L) {
  m <- bc[conc_year >= from & conc_year <= to,
          .(conceptions = sum(births), weeks_known = sum(weeks_known)), by = .(year = conc_year, month = conc_month)]
  m[, ym := ym(year, month)][order(ym)]
}

# Newey-West standard errors for an lm fit (Bartlett kernel).
nw_se <- function(fit, lag = 12L) {
  X <- stats::model.matrix(fit); e <- stats::residuals(fit); n <- nrow(X)
  bread <- solve(crossprod(X))
  u <- X * e
  S <- crossprod(u)
  for (l in seq_len(min(lag, n - 1L))) {
    g <- crossprod(u[(l + 1):n, , drop = FALSE], u[1:(n - l), , drop = FALSE])
    S <- S + (1 - l / (lag + 1)) * (g + t(g))
  }
  sqrt(diag(bread %*% S %*% bread))
}

# Log monthly conceptions on calendar-month effects, a trend and steps.
# trend: "none", "linear", "quadratic" or a spline with df degrees of freedom.
# With a 12-month window either side, a trend and a step cannot be told apart
# once calendar months are controlled for, so that window has no trend.
its_fit <- function(m, from, to, steps = c(intro = INTRO_YM, cancel = CANCEL_YM), trend = "linear", df = 4L) {
  d <- m[ym >= from & ym <= to]
  d[, t := (ym - from) / 12]
  terms <- c("factor(month)")
  terms <- c(terms, switch(trend, none = NULL, linear = "t", quadratic = "poly(t, 2)",
                           spline = sprintf("splines::ns(t, df = %d)", df)))
  for (s in names(steps)) {
    v <- as.numeric(d$ym >= steps[[s]])
    if (length(unique(v)) == 2L) { d[, (s) := v]; terms <- c(terms, s) }
  }
  fit <- stats::lm(stats::as.formula(paste("log(conceptions) ~", paste(terms, collapse = " + "))), data = d)
  se <- nw_se(fit)
  est <- stats::coef(fit)
  keep <- intersect(names(steps), names(est))
  data.table::data.table(step = keep, coef = est[keep], se = se[keep],
                         effect_pct = 100 * (exp(est[keep]) - 1),
                         low_pct = 100 * (exp(est[keep] - 1.96 * se[keep]) - 1),
                         high_pct = 100 * (exp(est[keep] + 1.96 * se[keep]) - 1),
                         from = from, to = to, trend = trend, months = nrow(d))
}

# Main model and robustness: 2003-2013 with several trends; windows of 12, 24
# and 36 months around each event with a linear trend; the introduction
# window cut before the crisis (to September 2008); placebo dates.
cheque_models <- function(m) {
  main <- data.table::rbindlist(lapply(c("linear", "quadratic", "spline"), function(tr)
    its_fit(m, ym(2003L, 1L), ym(2013L, 12L), trend = tr)[, spec := paste("2003-2013,", tr, "trend")]))
  win <- data.table::rbindlist(lapply(c(12L, 24L, 36L), function(w) {
    tr <- if (w == 12L) "none" else "linear"
    rbind(
      its_fit(m, INTRO_YM - w, INTRO_YM + w - 1L, steps = c(intro = INTRO_YM), trend = tr)[, spec := sprintf("±%d months", w)],
      its_fit(m, CANCEL_YM - w, CANCEL_YM + w - 1L, steps = c(cancel = CANCEL_YM, intro = INTRO_YM), trend = tr)[step == "cancel"][, spec := sprintf("±%d months", w)])
  }))
  precrisis <- rbind(
    its_fit(m, INTRO_YM - 24L, ym(2008L, 9L), steps = c(intro = INTRO_YM))[, spec := "to September 2008"],
    its_fit(m, INTRO_YM - 36L, ym(2008L, 9L), steps = c(intro = INTRO_YM))[, spec := "36 months before, to September 2008"])
  placebo <- data.table::rbindlist(lapply(list(c(2004L, 7L), c(2005L, 7L), c(2012L, 4L), c(2013L, 4L)), function(p) {
    at <- ym(p[1], p[2])
    its_fit(m, at - 24L, at + 23L, steps = c(placebo = at))[, spec := sprintf("placebo %d-%02d, ±24 months", p[1], p[2])]
  }))
  out <- rbind(main[, group := "main"], win[, group := "window"], precrisis[, group := "pre-crisis"],
               placebo[, group := "placebo"])
  out[order(group, step, spec)]
}

# Fitted counterfactual for the chart: the main linear-trend model with both
# steps switched off after each event.
cheque_fitted <- function(m) {
  d <- m[ym >= ym(2003L, 1L) & ym <= ym(2013L, 12L)]
  d[, `:=`(t = (ym - min(ym)) / 12, intro = as.numeric(ym >= INTRO_YM), cancel = as.numeric(ym >= CANCEL_YM))]
  fit <- stats::lm(log(conceptions) ~ factor(month) + t + intro + cancel, data = d)
  d[, fitted := exp(stats::fitted(fit))]
  nd <- data.table::copy(d)[, `:=`(intro = 0, cancel = 0)]
  d[, without_benefit := exp(stats::predict(fit, newdata = nd))]
  # Without the calendar: each month over its usual size in the model, so that
  # the average month stays the same.
  k <- stats::coef(fit)[paste0("factor(month)", 2:12)]
  size <- exp(c(0, unname(k))); size <- size / exp(mean(log(size)))
  d[, adjusted := conceptions / size[month]]
  d[, .(year, month, conceptions, adjusted, fitted, without_benefit)]
}

# Robustness verdict (METHODOLOGY §10.3): Cause only if every non-placebo
# estimate has the published sign, the main estimates are significant, and
# no placebo is significant.
cheque_verdict <- function(models) {
  intro <- models[step == "intro" & group != "placebo"]
  cancel <- models[step == "cancel" & group != "placebo"]
  plc <- models[group == "placebo"]
  sig <- function(d) d$low_pct > 0 | d$high_pct < 0
  data.table::data.table(
    intro_sign_ok = all(intro$effect_pct > 0), intro_main_sig = all(sig(intro[group == "main"])),
    cancel_sign_ok = all(cancel$effect_pct < 0), cancel_main_sig = all(sig(cancel[group == "main"])),
    placebos_null = !any(sig(plc)),
    intro_range = paste(round(range(intro$effect_pct), 1), collapse = " to "),
    cancel_range = paste(round(range(cancel$effect_pct), 1), collapse = " to ")
  )[, tier := data.table::fifelse(intro_sign_ok & cancel_sign_ok & intro_main_sig & cancel_main_sig & placebos_null,
                                  "cause", "published estimates only")][]
}
