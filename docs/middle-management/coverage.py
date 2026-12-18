"""Count complementary first-cast contracts in the published CSV, after the fact."""
from csv import DictReader
from pathlib import Path

CSV = Path(__file__).resolve().parents[2] / "public/middle-management/results.csv"
NAMES = ("Basil", "Moss", "Penny", "Clove")
POLICIES = ("off", "ink", "clerk", "call")
TAPES = range(106, 362)


def read_results(path):
    deliveries = {}
    with path.open(encoding="utf-8", newline="") as file:
        for row in DictReader(file):
            if row["phase"] == "original":
                continue
            key = row["register"], row["mouse"], int(row["tape"])
            if row["phase"] != "replay" or key in deliveries:
                raise ValueError(f"Unexpected or duplicate observation {key}")
            sent = int(row["delivered"])
            if int(row["met_contract"]) != int(sent >= 140):
                raise ValueError(f"Inconsistent contract flag for {key}")
            deliveries[key] = sent
    expected = {(p, m, t) for p in POLICIES for m in NAMES for t in TAPES}
    if deliveries.keys() != expected:
        raise ValueError("Expected each first-cast script on every replay tape under each policy")
    return deliveries


def compare(deliveries, policy):
    wins = {m: {t for t in TAPES if deliveries[policy, m, t] >= 140} for m in NAMES}
    basil = wins["Basil"]
    return wins, {m: wins[m] - basil for m in NAMES[1:]}, set.union(*wins.values())


if __name__ == "__main__":
    data = read_results(CSV)
    for policy in POLICIES:
        wins, extra, covered = compare(data, policy)
        print(f"{policy}: {len(wins['Basil'])} Basil, {len(covered)} any of four, {len(TAPES)} tapes")
        for name, tapes in extra.items():
            print(f"  {name}: {len(wins[name])} alone, adds {len(tapes)} to Basil", sorted(tapes))
    # Regression checks for the descriptive comparison in FN-01.
    assert [len(compare(data, p)[2]) for p in POLICIES] == [209, 241, 21, 214]
    assert compare(data, "off")[1] == {"Moss": set(), "Penny": {278}, "Clove": {278, 279}}
    assert all(data["off", "Moss", t] == data["off", "Basil", t] for t in TAPES)
