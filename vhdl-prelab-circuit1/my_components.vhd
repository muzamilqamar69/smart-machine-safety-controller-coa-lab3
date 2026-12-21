-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

-- Package (own library) for the Pre-Lab circuit.
-- NOTE: keep this in a separate Quartus project from the ALU,
-- because the ALU project also has a package named my_components.
package my_components is

    component myinverter
        Port ( inv_in  : in  STD_LOGIC;
               inv_out : out STD_LOGIC);
    end component;

    component nand_2
        Port ( nand2_in1 : in  STD_LOGIC;
               nand2_in2 : in  STD_LOGIC;
               nand2_out : out STD_LOGIC);
    end component;

    component nand_3
        Port ( nand3_in1 : in  STD_LOGIC;
               nand3_in2 : in  STD_LOGIC;
               nand3_in3 : in  STD_LOGIC;
               nand3_out : out STD_LOGIC);
    end component;

end package my_components;
