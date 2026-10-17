

def top_category(scores: dict[str, int]):
    if not scores:
        return None
    top = max(scores, key=lambda k: (scores[k], k))
    return top if scores[top] > 0 else None