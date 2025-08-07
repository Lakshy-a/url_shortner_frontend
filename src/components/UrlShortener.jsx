import axios from 'axios';
import React, { useState } from 'react';

const UrlShortener = () => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortenedUrl, setShortenedUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!originalUrl.trim()) {
      setError('Please enter a valid URL');
      return;
    }

    // Basic URL validation
    try {
      new URL(originalUrl);
    } catch {
      setError('Please enter a valid URL (include http:// or https://)');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = axios.post(`${import.meta.env.VITE_BACKEND_API_URL}/api/create`, { url: originalUrl });
      const { data } = await response;
      if (!data || !data.shortUrl) {
        throw new Error('Invalid response from server');
      }
      setShortenedUrl(data.shortUrl);
    } catch (err) {
      setError('Failed to shorten URL. Please try again.');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortenedUrl);
      setIsCopied(true);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleReset = () => {
    setOriginalUrl('');
    setShortenedUrl('');
    setError('');
    setIsCopied(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
        URL Shortener
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
            Enter your long URL
          </label>
          <input
            type="text"
            id="url"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            placeholder="https://example.com/very-long-url"
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
          />
        </div>

        {error && (
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !originalUrl.trim()}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Shortening...' : 'Shorten URL'}
        </button>
      </form>

      {shortenedUrl && (
        <div className="mt-8 p-4 bg-green-50 rounded-md">
          <h3 className="text-lg font-semibold text-green-800 mb-3">
            Your shortened URL:
          </h3>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={shortenedUrl}
              readOnly
              className="flex-1 px-3 py-2 bg-white border border-green-300 rounded-md text-green-800 font-mono"
            />
            <button
              onClick={handleCopy}
              className={`px-4 py-2 text-white rounded-md focus:outline-none focus:ring-2 transition-colors ${
                isCopied
                  ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                  : 'bg-gray-600 hover:bg-gray-700 focus:ring-gray-500'
              }`}
            >
              {isCopied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <button
            onClick={handleReset}
            className={`mt-3 text-sm underline transition-colors ${
              isCopied
                ? 'text-green-700 hover:text-green-800'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Shorten another URL
          </button>
        </div>
      )}
    </div>
  );
};

export default UrlShortener;
