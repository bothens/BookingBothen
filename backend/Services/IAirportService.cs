using FlightAutocomplete.Api.Models;

namespace FlightAutocomplete.Api.Services;

public interface IAirportService
{
    IReadOnlyList<AirportOption> Search(string? query, int maxResults = 8);
}
