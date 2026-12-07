import { v4 as uuidv4 } from "uuid";
import CommunityBookModel from "./model";

export default function CommunityBooksDao() {
  const findAllCommunityBooks = () => CommunityBookModel.find();

  const findCommunityBookById = (id: string) => CommunityBookModel.findById(id);

  const findCommunityBooksByAuthor = (authorId: string) =>
    CommunityBookModel.find({ authorId });

  const createCommunityBook = (authorId: string, book) => {
    const newBook = {
      ...book,
      _id: uuidv4(),
      authorId,
      datePublished: new Date().toISOString().split("T")[0],
    };

    return CommunityBookModel.create(newBook);
  };

  const updateCommunityBook = (id: string, updates) =>
    CommunityBookModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    );

  const deleteCommunityBook = (id: string) =>
    CommunityBookModel.findByIdAndDelete(id);

  return {
    findAllCommunityBooks,
    findCommunityBookById,
    findCommunityBooksByAuthor,
    createCommunityBook,
    updateCommunityBook,
    deleteCommunityBook,
  };
}
