using FlightAutocomplete.Api.Models;

namespace FlightAutocomplete.Api.Services;

public interface IFlightRedirectService
{
    string BuildRedirectUrl(FlightSearchRequest request);
}
