-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity fulladder is
    Port ( a    : in  STD_LOGIC;
           b    : in  STD_LOGIC;
           cin  : in  STD_LOGIC;
           sum  : out STD_LOGIC;
           cout : out STD_LOGIC);
end fulladder;

architecture Structural of fulladder is
    -- components used inside this design
    component halfadder
        Port ( a     : in  STD_LOGIC;
               b     : in  STD_LOGIC;
               sum   : out STD_LOGIC;
               carry : out STD_LOGIC);
    end component;

    component orgate
        Port ( a : in  STD_LOGIC;
               b : in  STD_LOGIC;
               y : out STD_LOGIC);
    end component;

    signal s1, c1, c2 : STD_LOGIC;   -- internal connecting signals
begin
    HA1 : halfadder port map (a => a,  b => b,   sum => s1,  carry => c1);
    HA2 : halfadder port map (a => s1, b => cin, sum => sum, carry => c2);
    OR1 : orgate    port map (a => c1, b => c2,  y => cout);
end Structural;
