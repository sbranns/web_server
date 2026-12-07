let requestCount = 0;

export default function BooksDao() {
  async function searchBooks(query: string, limit: number) {
    requestCount++;
    console.log(`Open Library requests: ${requestCount}`);

    const response = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=key,title,author_name,cover_i,ratings_average,ratings_count`,
      {
        headers: {
          "User-Agent":
            "Bookshelf/1.0 (Web development coursework; contact: sambranns@gmail.com)",
        },
        signal: AbortSignal.timeout(60000),
      },
    );

    if (!response.ok) {
      throw new Error(
        `Open Library error: ${response.status} ${response.statusText}`,
      );
    }

    const data = await response.json();

    return data.docs;
  }

  async function getBookByKey(key: string) {
    requestCount++;
    console.log(`Open Library requests: ${requestCount}`);

    const url = `https://openlibrary.org${key}.json`;

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Bookshelf/1.0 (Web development coursework; contact: sambranns@gmail.com)",
      },
      signal: AbortSignal.timeout(60000),
    });

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(
        `Open Library error: ${response.status} ${response.statusText} - ${errorText}`,
      );
    }

    return await response.json();
  }

  return {
    searchBooks,
    getBookByKey,
  };
}
