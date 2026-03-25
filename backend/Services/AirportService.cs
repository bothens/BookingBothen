using System.Text.Json;
using FlightAutocomplete.Api.Models;

namespace FlightAutocomplete.Api.Services;

public class AirportService : IAirportService
{
    private readonly IReadOnlyList<AirportOption> _airports;

    public AirportService(IWebHostEnvironment environment)
    {
        var filePath = Path.Combine(environment.ContentRootPath, "Data", "airports.json");

        if (!File.Exists(filePath))
        {
            throw new FileNotFoundException("Could not find airports data file.", filePath);
        }

        var json = File.ReadAllText(filePath);

        _airports = JsonSerializer.Deserialize<List<AirportOption>>(json, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true,
        }) ?? [];
    }

    public IReadOnlyList<AirportOption> Search(string? query, int maxResults = 8)
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            return [];
        }

        var normalizedQuery = query.Trim();

        // Keep the matching logic simple: code, city, or airport name.
        return _airports
            .Where(airport =>
                airport.City.Contains(normalizedQuery, StringComparison.OrdinalIgnoreCase) ||
                airport.Airport.Contains(normalizedQuery, StringComparison.OrdinalIgnoreCase) ||
                airport.Code.Contains(normalizedQuery, StringComparison.OrdinalIgnoreCase))
            .OrderBy(airport => GetRank(airport, normalizedQuery))
            .ThenBy(airport => airport.City)
            .Take(maxResults)
            .ToList();
    }

    private static int GetRank(AirportOption airport, string query)
    {
        if (airport.Code.Equals(query, StringComparison.OrdinalIgnoreCase))
        {
            return 0;
        }

        if (airport.City.StartsWith(query, StringComparison.OrdinalIgnoreCase))
        {
            return 1;
        }

        if (airport.Airport.StartsWith(query, StringComparison.OrdinalIgnoreCase))
        {
            return 2;
        }

        if (airport.Code.StartsWith(query, StringComparison.OrdinalIgnoreCase))
        {
            return 3;
        }

        return 4;
    }
}
