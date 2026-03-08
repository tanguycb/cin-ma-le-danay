import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import {
  Cloud,
  CloudRain,
  CloudSnow,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";

interface WeatherData {
  temperature: number;
  weatherCode: number;
  windSpeed: number;
  snowfall: number;
}

const WMO_CODES: Record<
  number,
  { label: string; labelEn: string; icon: React.FC<{ className?: string }> }
> = {
  0: { label: "Ciel dégagé", labelEn: "Clear sky", icon: Sun },
  1: { label: "Partiellement nuageux", labelEn: "Partly cloudy", icon: Cloud },
  2: { label: "Nuageux", labelEn: "Cloudy", icon: Cloud },
  3: { label: "Couvert", labelEn: "Overcast", icon: Cloud },
  61: { label: "Pluie légère", labelEn: "Light rain", icon: CloudRain },
  63: { label: "Pluie modérée", labelEn: "Moderate rain", icon: CloudRain },
  71: { label: "Neige légère", labelEn: "Light snow", icon: CloudSnow },
  73: { label: "Neige modérée", labelEn: "Moderate snow", icon: CloudSnow },
  75: { label: "Neige forte", labelEn: "Heavy snow", icon: CloudSnow },
  77: { label: "Grains de neige", labelEn: "Snow grains", icon: CloudSnow },
  80: { label: "Averses", labelEn: "Rain showers", icon: CloudRain },
  85: { label: "Averses de neige", labelEn: "Snow showers", icon: CloudSnow },
  95: { label: "Orage", labelEn: "Thunderstorm", icon: Cloud },
};

function getWeatherInfo(code: number) {
  const rounded = Math.floor(code / 10) * 10;
  return (
    WMO_CODES[code] ??
    WMO_CODES[rounded] ?? {
      label: "Variable",
      labelEn: "Variable",
      icon: Cloud,
    }
  );
}

export function WeatherWidget() {
  const { t, language } = useLanguage();

  const { data: weather, isLoading } = useQuery<WeatherData>({
    queryKey: ["weather-laclusaz"],
    queryFn: async () => {
      const url =
        "https://api.open-meteo.com/v1/forecast?latitude=45.9044&longitude=6.4242&current=temperature_2m,weather_code,wind_speed_10m,snowfall&timezone=Europe/Paris";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather fetch failed");
      const data = await res.json();
      return {
        temperature: Math.round(data.current.temperature_2m),
        weatherCode: data.current.weather_code,
        windSpeed: Math.round(data.current.wind_speed_10m),
        snowfall: data.current.snowfall,
      };
    },
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="glass-card rounded-xl p-4 flex items-center gap-3 animate-pulse">
        <div className="w-10 h-10 bg-muted rounded-lg" />
        <div className="space-y-2">
          <div className="w-24 h-3 bg-muted rounded" />
          <div className="w-16 h-3 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!weather) {
    return null;
  }

  const info = getWeatherInfo(weather.weatherCode);
  const WeatherIcon = info.icon;
  const isSnow = weather.weatherCode >= 70 && weather.weatherCode < 80;
  const isBadWeather = weather.weatherCode >= 60;
  const isGoodWeather = weather.weatherCode <= 3;

  return (
    <div className="glass-card rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
            <WeatherIcon className="w-6 h-6 text-ice" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              La Clusaz
            </p>
            <p className="text-lg font-bold text-snow flex items-center gap-1">
              <Thermometer className="w-4 h-4 text-gold" />
              {weather.temperature}°C
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-ice/80">
            {language === "fr" ? info.label : info.labelEn}
          </p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground justify-end mt-0.5">
            <Wind className="w-3 h-3" />
            {weather.windSpeed} km/h
          </div>
        </div>
      </div>

      {/* Conditional banners */}
      {isSnow && (
        <div className="bg-blue-500/20 border border-blue-400/30 rounded-lg px-3 py-2 text-sm text-blue-200 font-medium text-center">
          {t("home.weather.snow")}
        </div>
      )}
      {isBadWeather && !isSnow && (
        <div className="bg-gold/20 border border-gold/30 rounded-lg px-3 py-2 text-sm text-gold font-medium text-center">
          🎬 {t("home.weather.bad")}
        </div>
      )}
      {isGoodWeather && (
        <div className="bg-green-500/20 border border-green-400/30 rounded-lg px-3 py-2 text-sm text-green-200 text-center">
          ☀️{" "}
          {language === "fr"
            ? "Belle journée pour le ski !"
            : "Great day for skiing!"}
        </div>
      )}
    </div>
  );
}
