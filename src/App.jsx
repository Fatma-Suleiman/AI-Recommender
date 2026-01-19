import React, { useReducer, useEffect, useCallback } from "react";
import SelectField from "./components/Select";
import listOfGenreOption from "./store/genre.json";
import listOfMoodOption from "./store/mood.json";
import './App.css'


const initialState = {
  genre: "",
  mood: "",
  level: "",
  aiResponses: [],
  availableMoodBasedOnGenre: []
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_GENRE":
      return {
        ...state,
        genre: action.payload,
        mood: "",
      };

    case "SET_MOOD":
      return { ...state, mood: action.payload };

    case "SET_LEVEL":
      return { ...state, level: action.payload };

    case "SET_AVAILABLE_MOOD":
      return { ...state, availableMoodBasedOnGenre: action.payload };

    case "ADD_RESPONSE":
      return {
        ...state,
        aiResponses: [...state.aiResponses, action.payload]
      };

    default:
      return state;
  }
}


export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { genre, mood, level, aiResponses, availableMoodBasedOnGenre } = state;


  useEffect(() => {
    dispatch({
      type: "SET_AVAILABLE_MOOD",
      payload: listOfMoodOption[genre] || []
    });
  }, [genre]);


  const fetchRecommendations = useCallback(async () => {
    if (!genre || !mood || !level) return;

    try {
      const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Recommend 6 books for a ${level} ${genre} reader feeling ${mood}. Explain why.`
                  }
                ]
              }
            ]
          })
        }
      );

      const data = await response.json();

      dispatch({
        type: "ADD_RESPONSE",
        payload: data?.candidates?.[0]
      });

    } catch (err) {
      console.log(err);
    }
  }, [genre, mood, level]);

  return (
    <section>
      <SelectField
        placeholder="Please select a genre"
        id="genre"
        options={listOfGenreOption}
        onSelect={(value) =>
          dispatch({ type: "SET_GENRE", payload: value })
        }
        value={genre}
      />

      <SelectField
        placeholder="Please select a mood"
        id="mood"
        options={availableMoodBasedOnGenre}
        onSelect={(value) =>
          dispatch({ type: "SET_MOOD", payload: value })
        }
      />

      <SelectField
        placeholder="Please select a level"
        id="level"
        options={["Beginner", "Intermediate", "Expert"]}
        onSelect={(value) =>
          dispatch({ type: "SET_LEVEL", payload: value })
        }
      />

      <button onClick={fetchRecommendations}>
        Get Recommendation
      </button>

      <br /><br />

      {aiResponses.map((recommend, index) => (
        <details key={index}>
          <summary>Recommendation {index + 1}</summary>
          <p>{recommend?.content?.parts?.[0]?.text}</p>
        </details>
      ))}
    </section>
  );
}
