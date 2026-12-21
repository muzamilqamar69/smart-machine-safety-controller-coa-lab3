-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

package my_components is

    component andgate
        Port ( a : in  STD_LOGIC;
               b : in  STD_LOGIC;
               y : out STD_LOGIC);
    end component;

    component orgate
        Port ( a : in  STD_LOGIC;
               b : in  STD_LOGIC;
               y : out STD_LOGIC);
    end component;

    component nandgate
        Port ( a : in  STD_LOGIC;
               b : in  STD_LOGIC;
               y : out STD_LOGIC);
    end component;

    component halfadder
        Port ( a     : in  STD_LOGIC;
               b     : in  STD_LOGIC;
               sum   : out STD_LOGIC;
               carry : out STD_LOGIC);
    end component;

    component fulladder
        Port ( a    : in  STD_LOGIC;
               b    : in  STD_LOGIC;
               cin  : in  STD_LOGIC;
               sum  : out STD_LOGIC;
               cout : out STD_LOGIC);
    end component;

    component mux4to1
        Port ( d0  : in  STD_LOGIC;
               d1  : in  STD_LOGIC;
               d2  : in  STD_LOGIC;
               d3  : in  STD_LOGIC;
               sel : in  STD_LOGIC_VECTOR (1 downto 0);
               y   : out STD_LOGIC);
    end component;

end package my_components;
