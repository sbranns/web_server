export type Author = {
  key: string;
  name: string;
  personal_name?: string;
};

export default function AuthorsDao() {
  async function getAuthorById(authorId: string) {
    const response = await fetch(
      `https://openlibrary.org/authors/${authorId}.json`,
      {
        headers: {
          "User-Agent":
            "Bookshelf/1.0 (Web development coursework; NEU student; contact: sambranns@gmail.com)",
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch author");
    }

    return await response.json();
  }

  return {
    getAuthorById,
  };
}
