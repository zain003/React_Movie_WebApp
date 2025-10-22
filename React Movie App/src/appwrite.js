import { Client, Account, Databases, Storage, ID,Query } from "appwrite";

const client = new Client()
  .setEndpoint(
    import.meta.env.VITE_APPWRITE_ENDPOINT || process.env.REACT_APP_APPWRITE_ENDPOINT
  )
  .setProject(
    import.meta.env.VITE_APPWRITE_PROJECT_ID || process.env.REACT_APP_APPWRITE_PROJECT_ID
  );

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { ID };

const databaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID ;
  const collectionId = import.meta.env.VITE_APPWRITE_USERS_COLLECTION_ID ;
  const projectID= import.meta.env.VITE_APPWRITE_PROJECT_ID ;

export const updateSearchCount= async (searchTerm,movie) => {
 try{
const result= await databases.listDocuments(databaseId, collectionId, [
  Query.equal("searchTerm", searchTerm)
]);
if(result.total === 0){
  await databases.createDocument(databaseId, collectionId, ID.unique(), {
    searchTerm: searchTerm,
    count: 1,
    movie_id: movie.id,
    poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`
  });
}
  else{
    const doc = result.documents[0];
    await databases.updateDocument(databaseId, collectionId, doc.$id, {
      count: doc.count + 1
    });

  }

 }
 catch(err){
  console.error("Error updating search count:", err);
 }
  
};


export const trendingMovies= async () => {
  try{
 const result= await databases.listDocuments(databaseId, collectionId, [
    Query.orderDesc("count"),
    Query.limit(5)
  ]);
  return result.documents;
  }
  catch(err){
    console.error("Error fetching trending movies:", err);
    return [];
  }
}