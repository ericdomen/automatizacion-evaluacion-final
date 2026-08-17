from prometheus_client import Counter

# Business metric, separate from the auto-instrumented HTTP metrics:
# lets Grafana chart score submissions per game without parsing route labels.
scores_submitted_total = Counter(
    "pixelhub_scores_submitted_total",
    "Total de puntajes guardados exitosamente, por juego",
    ["game_slug"],
)
