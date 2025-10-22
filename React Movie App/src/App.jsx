import { use, useEffect, useState } from 'react'
import {useDebounce} from 'react-use'
import { trendingMovies } from './appwrite.js'  


import './App.css'
import hero from './assets/hero-img.png'
import bg from './assets/bg.png'
import Search  from './components/Search'
import MovieCard from './components/MovieCard'
import Spinner from './components/Spinner'
import { updateSearchCount } from './appwrite.js'


const API_BASE_URL="https://api.themoviedb.org/3";
const API_KEY=import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  }
}

function App() {
 const [searchTerm, setsearchTerm]=useState("");
 const [errorMessage, seterrorMessage]=useState("");
 const [moviesList, setmoviesList]=useState([]);
 const [isLoading, setisLoading]=useState(false);
 const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
 const [trendingList, settrendingList]=useState([]);
 useDebounce(
    () => {
      setDebouncedSearchTerm(searchTerm);
    },
    500,
    [searchTerm]
  );


 const fetchMovies=async (query='')=>{
 
  setisLoading(true);
  seterrorMessage("");
  
  try{
         const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

    const response=await fetch(endpoint, API_OPTIONS);
    if(!response.ok){
      throw new Error("Network response was not ok");
    }
    const data=await response.json();
   if (!data.results || data.results.length === 0) {
        seterrorMessage("No movies found");
        setmoviesList([]);
        return;
      }
    setmoviesList(data.results);
    if(query && data.results.length > 0){
      await updateSearchCount(query, data.results[0]);
    }
  }catch(err){
    console.log("Error fetching movies:",err);
    seterrorMessage("Failed to fetch movies. Please try again later.");
  }
  finally{
    setisLoading(false);  
  }
}

const fetchTrending=async()=>{
  try{
    const trending= await trendingMovies();
    settrendingList(trending);
  }
  catch(err){
    console.error("Error fetching trending movies:", err);
  }
}

useEffect(() => {
    fetchTrending();
  }, []);


useEffect(() => {
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);




  return (
    <main>
      <div className="pattern" style={{ backgroundImage: `url(${bg})` }} />
      <div className="wrapper img-url">
        <header>
        
          <img src={hero} alt="Hero" />
          <h1>
            Find <span className="text-gradient">Movies</span> You'll Enjoy Without the Hassle
          </h1>
          <Search searchTerm={searchTerm} setsearchTerm={setsearchTerm} />
        </header>

          {trendingList.length > 0 && (
        <section className="trending">
<h2>Trending Movies</h2>
<ul>
          {trendingList.map((movie,index) => (
            <li key={movie.$id} >
<p>
{index + 1}
</p>
<img src={movie.poster_url} alt={movie.title} />

            </li>
          ))}
</ul>
        </section>
        )}
        
        <section className="all-movies">
          <h2 >All Movies</h2>
          {isLoading ? (
            <div className="flex justify-center items-center min-h-[100px]">
    <Spinner />
  </div>
          ) : errorMessage ? (
            <p className="error-message">{errorMessage}</p>
          ) : moviesList.length === 0 ? (
            <p className="text-white">No movies to display.</p>
          ) : (
            <ul>
              {moviesList.map((movie) => (
                <MovieCard key={movie.id} movie={movie}/>
              ))}
            </ul>
          )}
        </section>
      </div>
       
      
      
    
    </main>
  );
}

export default App;