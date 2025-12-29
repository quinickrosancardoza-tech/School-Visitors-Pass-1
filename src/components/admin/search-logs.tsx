import { useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import { Search, User, Briefcase, Calendar } from "lucide-react";
import { projectId, publicAnonKey } from "../../utils/supabase/info";

interface SearchResult {
  id: string;
  type: "visitor" | "employee";
  name: string;
  department?: string;
  purpose: string;
  timestamp: string;
  status: string;
}

export function SearchLogs() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<"all" | "visitor" | "employee">("all");
  const [dateFilter, setDateFilter] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/search-logs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            query: searchQuery,
            type: searchType,
            date: dateFilter
          })
        }
      );

      const result = await response.json();
      if (result.success) {
        setResults(result.results || []);
      }
    } catch (err) {
      console.error("Error searching logs:", err);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSearchType("all");
    setDateFilter("");
    setResults([]);
    setSearched(false);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white p-6">
        <div className="mb-6">
          <h2 className="text-2xl text-gray-900">Search Logs</h2>
          <p className="text-sm text-gray-600">Search for visitors and employees in the database</p>
        </div>

        {/* Search Form */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="space-y-2">
            <Label>Search by Name</Label>
            <Input
              placeholder="Enter name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div className="space-y-2">
            <Label>Filter by Role</Label>
            <Select value={searchType} onValueChange={(value: any) => setSearchType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="visitor">Visitor</SelectItem>
                <SelectItem value="employee">Employee</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Filter by Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={handleSearch} disabled={loading} className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2">
            <Search className="w-4 h-4" />
            {loading ? "Searching..." : "Search"}
          </Button>
          {(searchQuery || searchType !== "all" || dateFilter) && (
            <Button onClick={clearFilters} variant="outline" className="border-orange-600 text-orange-600 hover:bg-orange-50">
              Clear Filters
            </Button>
          )}
        </div>

        {/* Results */}
        {searched && (
          <div className="mt-6">
            <h3 className="text-lg mb-4">Search Results ({results.length})</h3>
            {results.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No results found for "{searchQuery}"</p>
              </div>
            ) : (
              <div className="space-y-3">
                {results.map((result) => (
                  <Card key={result.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={result.type === "visitor" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}>
                            {result.type === "visitor" ? (
                              <><User className="w-3 h-3 mr-1 inline" />Visitor</>
                            ) : (
                              <><Briefcase className="w-3 h-3 mr-1 inline" />Employee</>
                            )}
                          </Badge>
                          <Badge variant="outline">{result.status}</Badge>
                        </div>
                        <p className="font-medium text-gray-900 mb-1">{result.name}</p>
                        {result.department && <p className="text-sm text-gray-600 mb-1">Department: {result.department}</p>}
                        <p className="text-sm text-gray-700">Purpose: {result.purpose}</p>
                      </div>
                      <div className="text-right text-sm text-gray-500">
                        <p>{new Date(result.timestamp).toLocaleDateString()}</p>
                        <p>{new Date(result.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}