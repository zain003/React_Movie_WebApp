import React from 'react';
import searchIcon from '../assets/Vector.svg';

 const Search=({searchTerm, setsearchTerm})=>{
  return (
    <div className="search">
        <div>
            <img src={searchIcon} alt="search"/>
            <input
            type="text"
            value={searchTerm}
            onChange={(e)=>setsearchTerm(e.target.value)}
            placeholder="Search for movies or TV series"
            />
        </div>
    </div>
  );
}
export default Search;