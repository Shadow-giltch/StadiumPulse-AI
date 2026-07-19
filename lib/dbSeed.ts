import { db } from "./firebase";
import { collection, doc, setDoc, getDocs, writeBatch, query, limit } from "firebase/firestore";
import {
  INITIAL_ZONES,
  INITIAL_TRANSIT,
  INITIAL_BINS,
  INITIAL_INCIDENTS,
  WEATHER,
  CrowdReading,
  TransitStatus,
  SmartBin,
  IncidentReport
} from "./simulatedData";

export async function seedDatabaseIfEmpty() {
  try {
    const q = query(collection(db, "crowdSignals"), limit(1));
    const snap = await getDocs(q);

    if (snap.empty) {
      console.log("Seeding simulated World Cup data into Firestore...");
      
      // Seed Crowd signals
      for (const zone of INITIAL_ZONES) {
        await setDoc(doc(db, "crowdSignals", zone.id), {
          id: zone.id,
          zone: zone.zone,
          density: zone.density,
          waitTime: zone.waitTime,
          trend: zone.trend,
          timestamp: new Date().toISOString()
        });
      }

      // Seed Transit status
      for (const transit of INITIAL_TRANSIT) {
        await setDoc(doc(db, "transitStatus", transit.id), transit);
      }

      // Seed Smart bins
      for (const bin of INITIAL_BINS) {
        await setDoc(doc(db, "smartBins", bin.id), bin);
      }

      // Seed Incidents
      for (const inc of INITIAL_INCIDENTS) {
        await setDoc(doc(db, "incidents", inc.id), inc);
      }

      // Seed weather
      await setDoc(doc(db, "weather", "current"), WEATHER);

      console.log("Database seeded successfully!");
    }
  } catch (error) {
    console.error("Failed to seed database:", error);
  }
}
