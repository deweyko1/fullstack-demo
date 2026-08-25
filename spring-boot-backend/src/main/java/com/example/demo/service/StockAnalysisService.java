package com.example.demo.service;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@Service
public class StockAnalysisService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ISO_LOCAL_DATE;

    private final Map<String, StockProfile> catalog = new LinkedHashMap<>();

    public StockAnalysisService() {
        seed();
    }

    public List<Map<String, Object>> search(String query) {
        String normalized = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        return catalog.values().stream()
                .filter(stock -> normalized.isEmpty()
                        || stock.symbol.toLowerCase(Locale.ROOT).contains(normalized)
                        || stock.name.toLowerCase(Locale.ROOT).contains(normalized)
                        || stock.sector.toLowerCase(Locale.ROOT).contains(normalized))
                .map(this::toSummary)
                .collect(Collectors.toList());
    }

    public Optional<Map<String, Object>> findBySymbol(String symbol) {
        return Optional.ofNullable(catalog.get(normalizeSymbol(symbol))).map(this::toDetail);
    }

    public Optional<List<Map<String, Object>>> history(String symbol, int days) {
        StockProfile stock = catalog.get(normalizeSymbol(symbol));
        if (stock == null) {
            return Optional.empty();
        }
        int window = Math.max(7, Math.min(days, stock.closes.size()));
        List<Map<String, Object>> points = new ArrayList<>();
        int start = stock.closes.size() - window;
        for (int i = start; i < stock.closes.size(); i++) {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("date", stock.dates.get(i));
            point.put("close", round(stock.closes.get(i)));
            point.put("volume", stock.volumes.get(i));
            points.add(point);
        }
        return Optional.of(points);
    }

    public Optional<Map<String, Object>> analyze(String symbol) {
        StockProfile stock = catalog.get(normalizeSymbol(symbol));
        if (stock == null) {
            return Optional.empty();
        }

        double latest = stock.closes.get(stock.closes.size() - 1);
        double prev = stock.closes.get(stock.closes.size() - 2);
        double weekAgo = stock.closes.get(Math.max(0, stock.closes.size() - 6));
        double monthAgo = stock.closes.get(Math.max(0, stock.closes.size() - 22));
        double sma20 = average(stock.closes, 20);
        double sma50 = average(stock.closes, 50);
        double volatility = annualizedVolatility(stock.closes, 20);
        double changePct = ((latest - prev) / prev) * 100.0;
        double weekPct = ((latest - weekAgo) / weekAgo) * 100.0;
        double monthPct = ((latest - monthAgo) / monthAgo) * 100.0;

        String trend;
        if (latest > sma20 && sma20 > sma50) {
            trend = "Bullish";
        } else if (latest < sma20 && sma20 < sma50) {
            trend = "Bearish";
        } else {
            trend = "Neutral";
        }

        String momentum;
        if (weekPct >= 3) {
            momentum = "Strong upward momentum over the past week.";
        } else if (weekPct <= -3) {
            momentum = "Downward pressure over the past week.";
        } else {
            momentum = "Price action is consolidating near recent levels.";
        }

        String relative;
        if (latest >= sma20) {
            relative = "Trading above the 20-day average, which often signals short-term strength.";
        } else {
            relative = "Trading below the 20-day average, which can signal short-term weakness.";
        }

        Map<String, Object> analysis = new LinkedHashMap<>();
        analysis.put("symbol", stock.symbol);
        analysis.put("trend", trend);
        analysis.put("momentum", momentum);
        analysis.put("summary", relative + " " + momentum);
        analysis.put("signals", List.of(
                Map.of("label", "20-day SMA", "value", round(sma20), "bias", latest >= sma20 ? "positive" : "negative"),
                Map.of("label", "50-day SMA", "value", round(sma50), "bias", latest >= sma50 ? "positive" : "negative"),
                Map.of("label", "20-day Volatility", "value", round(volatility) + "%", "bias", volatility > 35 ? "negative" : "neutral"),
                Map.of("label", "1-week Return", "value", formatSigned(weekPct) + "%", "bias", weekPct >= 0 ? "positive" : "negative"),
                Map.of("label", "1-month Return", "value", formatSigned(monthPct) + "%", "bias", monthPct >= 0 ? "positive" : "negative")
        ));
        analysis.put("metrics", Map.of(
                "lastClose", round(latest),
                "dayChangePct", round(changePct),
                "weekChangePct", round(weekPct),
                "monthChangePct", round(monthPct),
                "sma20", round(sma20),
                "sma50", round(sma50),
                "volatilityPct", round(volatility)
        ));
        return Optional.of(analysis);
    }

    private Map<String, Object> toSummary(StockProfile stock) {
        double latest = stock.closes.get(stock.closes.size() - 1);
        double prev = stock.closes.get(stock.closes.size() - 2);
        double changePct = ((latest - prev) / prev) * 100.0;
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("symbol", stock.symbol);
        summary.put("name", stock.name);
        summary.put("sector", stock.sector);
        summary.put("price", round(latest));
        summary.put("changePct", round(changePct));
        return summary;
    }

    private Map<String, Object> toDetail(StockProfile stock) {
        Map<String, Object> detail = new LinkedHashMap<>(toSummary(stock));
        detail.put("marketCap", stock.marketCap);
        detail.put("peRatio", stock.peRatio);
        detail.put("eps", stock.eps);
        detail.put("dividendYield", stock.dividendYield);
        detail.put("week52High", stock.week52High);
        detail.put("week52Low", stock.week52Low);
        detail.put("avgVolume", stock.avgVolume);
        detail.put("description", stock.description);
        return detail;
    }

    private void seed() {
        add("AAPL", "Apple Inc.", "Technology", 178.4, 1.4, 2.8e12, 29.4, 6.42, 0.5,
                "Consumer electronics, services, and platform software leader.");
        add("MSFT", "Microsoft Corporation", "Technology", 415.2, 1.2, 3.1e12, 35.1, 11.8, 0.7,
                "Cloud, productivity, and enterprise software franchise.");
        add("GOOGL", "Alphabet Inc.", "Communication Services", 141.6, 1.5, 1.8e12, 24.8, 5.8, 0.0,
                "Search, advertising, cloud, and AI infrastructure.");
        add("AMZN", "Amazon.com Inc.", "Consumer Discretionary", 178.9, 1.8, 1.9e12, 52.3, 3.4, 0.0,
                "E-commerce, logistics, and AWS cloud platform.");
        add("NVDA", "NVIDIA Corporation", "Technology", 875.3, 2.8, 2.2e12, 68.2, 12.9, 0.03,
                "Accelerated computing and AI GPU leader.");
        add("META", "Meta Platforms Inc.", "Communication Services", 505.7, 1.9, 1.3e12, 27.6, 18.4, 0.4,
                "Social platforms and Reality Labs investment cycle.");
        add("TSLA", "Tesla Inc.", "Consumer Discretionary", 248.1, 3.2, 7.9e11, 62.4, 3.9, 0.0,
                "Electric vehicles, energy storage, and autonomy bets.");
        add("JPM", "JPMorgan Chase & Co.", "Financials", 198.5, 1.1, 5.7e11, 12.1, 16.4, 2.3,
                "Diversified banking and capital markets franchise.");
        add("V", "Visa Inc.", "Financials", 279.4, 1.0, 5.4e11, 30.2, 9.1, 0.8,
                "Global payments network with high operating leverage.");
        add("XOM", "Exxon Mobil Corporation", "Energy", 112.8, 1.3, 4.5e11, 13.4, 8.9, 3.4,
                "Integrated oil and gas major with upstream exposure.");
    }

    private void add(
            String symbol,
            String name,
            String sector,
            double startPrice,
            double dailyVolPct,
            double marketCap,
            double peRatio,
            double eps,
            double dividendYield,
            String description
    ) {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        List<Double> closes = new ArrayList<>();
        List<Long> volumes = new ArrayList<>();
        List<String> dates = new ArrayList<>();
        double price = startPrice * 0.82;
        LocalDate day = LocalDate.now().minusDays(120);

        for (int i = 0; i < 120; i++) {
            double shock = random.nextGaussian() * (dailyVolPct / 100.0);
            double drift = 0.0008;
            price = Math.max(5.0, price * (1.0 + drift + shock));
            closes.add(price);
            volumes.add(8_000_000L + random.nextLong(0, 25_000_000L));
            dates.add(day.format(DATE_FMT));
            day = day.plusDays(1);
        }

        // Anchor the final price near the configured level for stable demos.
        double scale = startPrice / closes.get(closes.size() - 1);
        for (int i = 0; i < closes.size(); i++) {
            closes.set(i, closes.get(i) * scale);
        }

        double high = closes.stream().mapToDouble(Double::doubleValue).max().orElse(startPrice);
        double low = closes.stream().mapToDouble(Double::doubleValue).min().orElse(startPrice);
        long avgVolume = Math.round(volumes.stream().mapToLong(Long::longValue).average().orElse(0));

        catalog.put(symbol, new StockProfile(
                symbol, name, sector, closes, volumes, dates,
                marketCap, peRatio, eps, dividendYield, round(high), round(low), avgVolume, description
        ));
    }

    private static String normalizeSymbol(String symbol) {
        return symbol == null ? "" : symbol.trim().toUpperCase(Locale.ROOT);
    }

    private static double average(List<Double> values, int window) {
        int size = values.size();
        int count = Math.min(window, size);
        double sum = 0;
        for (int i = size - count; i < size; i++) {
            sum += values.get(i);
        }
        return sum / count;
    }

    private static double annualizedVolatility(List<Double> values, int window) {
        int size = values.size();
        int count = Math.min(window, size - 1);
        if (count < 2) {
            return 0;
        }
        List<Double> returns = new ArrayList<>();
        for (int i = size - count; i < size; i++) {
            double prev = values.get(i - 1);
            double curr = values.get(i);
            returns.add(Math.log(curr / prev));
        }
        double mean = returns.stream().mapToDouble(Double::doubleValue).average().orElse(0);
        double variance = 0;
        for (double r : returns) {
            variance += Math.pow(r - mean, 2);
        }
        variance /= (returns.size() - 1);
        return Math.sqrt(variance) * Math.sqrt(252) * 100.0;
    }

    private static double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private static String formatSigned(double value) {
        double rounded = round(value);
        return (rounded > 0 ? "+" : "") + rounded;
    }

    private record StockProfile(
            String symbol,
            String name,
            String sector,
            List<Double> closes,
            List<Long> volumes,
            List<String> dates,
            double marketCap,
            double peRatio,
            double eps,
            double dividendYield,
            double week52High,
            double week52Low,
            long avgVolume,
            String description
    ) {}
}
