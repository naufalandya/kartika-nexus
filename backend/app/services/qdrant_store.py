import os
import requests
from typing import List, Dict, Any

QDRANT_HOST = os.getenv("QDRANT_HOST", "http://127.0.0.1:6333")
COLLECTION_NAME = "pussiberad_sop"

class QdrantVectorService:
    """
    Sovereign Vector Knowledge Base connecting to Qdrant engine in WSL.
    Stores and indexes Pussiberad Incident Response SOPs and MITRE / DISARM countermeasures.
    """

    def __init__(self, host: str = QDRANT_HOST):
        self.host = host
        self.is_connected = self._check_connection()
        if self.is_connected:
            self._ensure_collection()

    def _check_connection(self) -> bool:
        try:
            res = requests.get(f"{self.host}", timeout=2)
            return res.status_code == 200
        except Exception:
            return False

    def _ensure_collection(self):
        try:
            # Check if collection exists
            res = requests.get(f"{self.host}/collections/{COLLECTION_NAME}", timeout=2)
            if res.status_code != 200:
                # Create collection with vector size 4 (mock/lightweight embedding space)
                payload = {
                    "vectors": {
                        "size": 4,
                        "distance": "Cosine"
                    }
                }
                requests.put(f"{self.host}/collections/{COLLECTION_NAME}", json=payload, timeout=3)
                self._seed_default_sop()
        except Exception as e:
            print(f"[QDRANT WARN] Could not ensure collection: {e}")

    def _seed_default_sop(self):
        """Seeds official Pussiberad response playbooks"""
        points = [
            {
                "id": 1,
                "vector": [0.9, 0.1, 0.2, 0.1],
                "payload": {
                    "doc_id": "SOP-PERIMETER-01",
                    "title": "SOP Penanganan Serangan Brute Force Gateway Komando",
                    "action": "Blokir subnet asal penyerang di firewall iptables, terapkan port knocking, isolasi akun terinfeksi."
                }
            },
            {
                "id": 2,
                "vector": [0.1, 0.9, 0.1, 0.3],
                "payload": {
                    "doc_id": "SOP-INFOWAR-02",
                    "title": "SOP Penanggulangan Operasi Disinformasi Media Sosial",
                    "action": "Koordinasi cepat dengan Dispenad, terbitkan Fact-Sheet sanggahan dalam < 15 menit, laporkan akun buzzer terkoordinasi."
                }
            },
            {
                "id": 3,
                "vector": [0.8, 0.7, 0.9, 0.1],
                "payload": {
                    "doc_id": "SOP-HYBRID-03",
                    "title": "SOP Penanganan Serangan Hibrida Gabungan (Siber-Kognitif)",
                    "action": "Peningkatan status siaga ke SIAGA 1, aktifkan mitigasi teknis dan penerangan secara simultan, terbitkan SITREP ke Panglima."
                }
            }
        ]
        try:
            requests.put(f"{self.host}/collections/{COLLECTION_NAME}/points", json={"points": points}, timeout=3)
        except Exception as e:
            print(f"[QDRANT WARN] Seeding error: {e}")

    def search_sop(self, query_topic: str) -> List[Dict[str, Any]]:
        """Search relevant playbooks based on threat profile"""
        if not self.is_connected:
            return self._fallback_sop()

        # Deterministic mock vector based on topic
        if "hybrid" in query_topic.lower() or "gabungan" in query_topic.lower():
            vector = [0.8, 0.7, 0.9, 0.1]
        elif "medsos" in query_topic.lower() or "buzzer" in query_topic.lower():
            vector = [0.1, 0.9, 0.1, 0.3]
        else:
            vector = [0.9, 0.1, 0.2, 0.1]

        try:
            res = requests.post(
                f"{self.host}/collections/{COLLECTION_NAME}/points/search",
                json={"vector": vector, "limit": 2, "with_payload": True},
                timeout=2
            )
            if res.status_code == 200:
                results = res.json().get("result", [])
                return [r.get("payload", {}) for r in results]
        except Exception:
            pass

        return self._fallback_sop()

    def _fallback_sop(self) -> List[Dict[str, Any]]:
        return [
            {
                "doc_id": "SOP-HYBRID-03",
                "title": "SOP Penanganan Serangan Hibrida Gabungan Pussiberad",
                "action": "Aktifkan isolasi firewall perimeter dan terbitkan Fact-Sheet Dispenad secara simultan."
            }
        ]

qdrant_service = QdrantVectorService()
