import React, { createContext, useContext, useState, useEffect } from 'react';
import kapwa1 from "../assets/TOUR_PACKAGES/kapwa1.png";
import ugnayan1 from "../assets/TOUR_PACKAGES/ugnayan1.png";
import samasama1 from "../assets/TOUR_PACKAGES/samasama1.png";
import { supabase } from '../supaBaseClient';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  // Official tour packages from TOUR_PACKAGES.md
  const defaultPackages = [
    {
      id: 1,
      title: "Kapwa Package (3D2N)",
      price: 7200,
      img: kapwa1,
      duration: "3 Days, 2 Nights",
      group: "Min 2-10 persons",
      desc: "Our signature multi-day retreat: Mt. Banahaw guided trek with folklore storytelling and Pamumuwesto, Sta. Lucia Falls water cleansing, Banahaw Circle Nature Retreat stay, FarmKO organic farm immersion, Tuob with Hilot, Kawa bath, and Tacsyapo reflection."
    },
    {
      id: 2,
      title: "Ugnayan Package (2D1N)",
      price: 4800,
      img: ugnayan1,
      duration: "2 Days, 1 Night",
      group: "Min 2-8 persons",
      desc: "A restorative 2D1N healing sanctuary stay at Banahaw Circle Nature Retreat with Arnis stick yoga, forest bathing, Sta. Lucia Falls meditation, Tuob with coconut charcoal and Hilot, campfire story circle, and organic farm tour."
    },
    {
      id: 3,
      title: "Sama-Sama Package (Day Tour)",
      price: 2500,
      img: samasama1,
      duration: "Day Tour",
      group: "Min 2-10 persons",
      desc: "A transformative full-day immersion: Mt. Banahaw guided trek with folklore storytelling, Arnis stick yoga, forest bathing, organic lunch, Kawa bath, Tuob with coconut charcoal and traditional Hilot session, and Tacsyapo reflection."
    }
  ];

  const defaultActivities = [
    { id: 1,  name: "Mt. Banahaw Guided Trek & Folklore Storytelling", price: 950,  icon: "⛰️", category: "Adventure" },
    { id: 2,  name: "Forest Bathing",                                   price: 500,  icon: "🌲", category: "Wellness"  },
    { id: 3,  name: "Sta. Lucia Falls Water Meditation & Cleansing",    price: 650,  icon: "💧", category: "Wellness"  },
    { id: 4,  name: "Arnis Stick Yoga",                                 price: 550,  icon: "🥋", category: "Wellness"  },
    { id: 5,  name: "Tuob with Coconut Charcoal & Traditional Hilot",   price: 1200, icon: "👐", category: "Wellness"  },
    { id: 6,  name: "Kawa Bath",                                        price: 800,  icon: "🛁", category: "Wellness"  },
    { id: 7,  name: "Organic Farm-to-Table Tour (FarmKO)",              price: 700,  icon: "🌾", category: "Food"      },
    { id: 8,  name: "Nature Sound Bathing & Meditation",                price: 450,  icon: "🎵", category: "Wellness"  },
    { id: 9,  name: "Bonfire Gathering & Pakikipagkapwa Circle",        price: 350,  icon: "🔥", category: "Culture"   },
    { id: 10, name: "Tacsyapo Wall Reflection",                         price: 300,  icon: "🪨", category: "Culture"   },
    { id: 11, name: "Stargazing",                                       price: 250,  icon: "🌟", category: "Leisure"   },
    { id: 12, name: "Baybayin Affirmation",                             price: 400,  icon: "✍️", category: "Culture"   },
    { id: 13, name: "Tree Planting",                                    price: 300,  icon: "🌱", category: "Culture"   },
    { id: 14, name: "Herbal Tea / Coconut Charcoal Detox Welcome",      price: 200,  icon: "🍵", category: "Food"      },
  ];

  // Initialize state from localStorage or defaults
  const [packages, setPackages] = useState(() => {
    const saved = localStorage.getItem('tahak_packages');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Cleanse legacy placeholder packages if present (e.g. old 6-package list)
        if (Array.isArray(parsed) && parsed.some(p => p.id === 4 || p.id === 5 || p.id === 6)) {
          localStorage.setItem('tahak_packages', JSON.stringify(defaultPackages));
          return defaultPackages;
        }
        return parsed;
      } catch (e) {
        console.error("Failed to parse packages from localStorage", e);
        return defaultPackages;
      }
    }
    return defaultPackages;
  });

  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem('tahak_activities');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Cleanse legacy placeholder activities (old 6-item list) by detecting
        // names that only existed in the placeholder set.
        const legacyNames = new Set([
          "Mountain Trekking", "Traditional Hilot",
          "Farm-to-Table Lunch", "Waterfalls Swim", "Tea Ritual"
        ]);
        if (Array.isArray(parsed) && parsed.some(a => legacyNames.has(a.name))) {
          localStorage.setItem('tahak_activities', JSON.stringify(defaultActivities));
          return defaultActivities;
        }
        return parsed;
      } catch (e) {
        console.error("Failed to parse activities from localStorage", e);
        return defaultActivities;
      }
    }
    return defaultActivities;
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('tahak_packages', JSON.stringify(packages));
    } catch (e) {
      console.error("Failed to save packages to localStorage", e);
    }
  }, [packages]);

  useEffect(() => {
    try {
      localStorage.setItem('tahak_activities', JSON.stringify(activities));
    } catch (e) {
      console.error("Failed to save activities to localStorage", e);
    }
  }, [activities]);

  // Keep the app immediately usable from defaults/cache, then refresh from Supabase.
  useEffect(() => {
    let isMounted = true;

    const loadLiveData = async () => {
      try {
        const [packagesResult, activitiesResult] = await Promise.all([
          supabase.from('packages').select('*').eq('is_active', true).order('id'),
          supabase.from('activities').select('*').eq('is_active', true).order('id'),
        ]);

        if (!isMounted) return;

        if (packagesResult.error) {
          console.error('Failed to load packages from Supabase', packagesResult.error);
        } else if (packagesResult.data) {
          const packageImages = { 1: kapwa1, 2: ugnayan1, 3: samasama1 };
          setPackages(packagesResult.data.map(pkg => ({
            ...pkg,
            img: packageImages[pkg.id] || pkg.image_url || pkg.img,
          })));
        }

        if (activitiesResult.error) {
          console.error('Failed to load activities from Supabase', activitiesResult.error);
        } else if (activitiesResult.data) {
          setActivities(activitiesResult.data);
        }
      } catch (error) {
        // Network and client failures leave the synchronous defaults/cache in place.
        console.error('Failed to load data from Supabase', error);
      }
    };

    loadLiveData();
    return () => { isMounted = false; };
  }, []);

  return (
    <DataContext.Provider value={{
      packages,
      setPackages,
      activities,
      setActivities
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
