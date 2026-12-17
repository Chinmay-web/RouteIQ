from app.engine.processors import calculate_fee


def test_processor_a_fee():
    assert calculate_fee(100, "A") == 3.20


def test_processor_b_fee():
    assert calculate_fee(100, "B") == 2.45


def test_processor_c_fee():
    assert calculate_fee(100, "C") == 3.45

def test_research_fee_rounding():
    assert calculate_fee(267.50, "B") == 6.14