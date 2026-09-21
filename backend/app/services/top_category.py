

def top_category(self):
    scores = self.category_scores
    if not scores:
        return None
    top = max(scores, key=lambda k: (scores[k], k))
    return top if scores[top] > 0 else None