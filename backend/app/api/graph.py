from fastapi import APIRouter
from typing import Dict, Any
from ..services.graph_service import defense_graph

router = APIRouter(prefix="/api/v1/graph", tags=["graph"])

@router.get("/ontology")
def get_graph_ontology() -> Dict[str, Any]:
    """Returns the Palantir Property Graph ontology data (Nodes & Edges)"""
    return defense_graph.get_ontology_graph()

@router.get("/stats")
def get_graph_stats():
    g = defense_graph.get_ontology_graph()
    return {
        "total_nodes": g["total_nodes"],
        "total_edges": g["total_edges"],
        "hybrid_correlation_detected": g["hybrid_correlation_detected"]
    }
