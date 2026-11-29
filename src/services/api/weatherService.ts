import { WeatherService } from './types';
import { WeatherSummary } from '../../types/weather';
import { MOCK_WEATHER_DATA } from '../mock/mockWeather';

export class MockWeatherService implements WeatherService {
  async getWeatherSummary(): Promise<WeatherSummary> {
    await new Promise(r => setTimeout(r, 200));
    return MOCK_WEATHER_DATA;
  }
}

export const weatherService: WeatherService = new MockWeatherService();
